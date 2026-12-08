import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup, 
  signOut as fbSignOut, 
  sendPasswordResetEmail,
  updateProfile as updateAuthProfile,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  onAuthStateChanged 
} from "firebase/auth";
import { 
  doc, 
  getDoc, 
  getDocs,
  setDoc, 
  updateDoc, 
  collection,
  query,
  where,
  onSnapshot, 
  serverTimestamp 
} from "firebase/firestore";
import { auth, db, googleProvider } from "../services/firebase";

const AuthContext = createContext();

/**
 * Format Firebase Auth errors into clear, user-friendly messages
 */
function getFriendlyAuthError(err) {
  if (!err) return "An unexpected error occurred.";
  const msg = err.code || err.message || "";
  
  if (msg.includes("user-not-found") || msg.includes("wrong-password") || msg.includes("invalid-credential")) {
    return "Invalid email, phone number, or password. Please verify and try again.";
  }
  if (msg.includes("email-already-in-use")) {
    return "An account with this email address already exists. Please sign in.";
  }
  if (msg.includes("weak-password")) {
    return "Password must be at least 6 characters long.";
  }
  if (msg.includes("invalid-email")) {
    return "Please enter a valid email address.";
  }
  if (msg.includes("popup-closed-by-user")) {
    return "Google sign-in popup was closed before completing.";
  }
  if (msg.includes("too-many-requests")) {
    return "Too many failed attempts. Please wait a moment and try again.";
  }
  if (msg.includes("network-request-failed")) {
    return "Network error. Please check your internet connection.";
  }
  return msg.replace("Firebase: ", "").replace(/\(auth\/.*\)\.?/, "").trim();
}

/**
 * Normalizes phone numbers by stripping non-digit symbols except leading +
 */
export function normalizePhone(str) {
  if (!str) return "";
  return str.replace(/[\s\-\(\)\.]/g, "");
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [guestPreview, setGuestPreview] = useState(false);

  const toggleManagerGuestPreview = () => {
    if (currentUser?.role === "manager" || currentUser?.email === "manager@gympro.com") {
      setGuestPreview((prev) => !prev);
    }
  };

  // Sync session state with Firebase Auth & Firestore live profile
  useEffect(() => {
    let unsubscribeDoc = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      // Unsubscribe previous document listener if exists
      if (unsubscribeDoc) {
        unsubscribeDoc();
        unsubscribeDoc = null;
      }

      if (firebaseUser) {
        try {
          const userDocRef = doc(db, "users", firebaseUser.uid);
          
          // Live snapshot listener: allows instant role updates and manager approvals
          unsubscribeDoc = onSnapshot(
            userDocRef,
            async (docSnap) => {
              if (docSnap.exists()) {
                const data = docSnap.data();
                const isManagerUser = data.role === "manager" || firebaseUser.email === "manager@gympro.com";
                const isApproved = isManagerUser ? true : (data.isApproved ?? (data.status === "approved"));
                const status = isManagerUser ? "approved" : (data.status || (isApproved ? "approved" : "pending_approval"));
                const isActive = isManagerUser ? true : (data.isActive ?? isApproved);

                setCurrentUser({
                  id: firebaseUser.uid,
                  uid: firebaseUser.uid,
                  email: firebaseUser.email,
                  name: data.name || firebaseUser.displayName || "Member",
                  photo: data.photo || firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(data.name || firebaseUser.displayName || "Member")}&background=2563eb&color=fff`,
                  phone: data.phone || firebaseUser.phoneNumber || "",
                  role: isManagerUser ? "manager" : (data.role || "user"),
                  status: status,
                  isApproved: isApproved,
                  isActive: isActive,
                  membershipType: data.membershipType || "monthly",
                  membershipStart: data.membershipStart || new Date().toISOString().split("T")[0],
                  membershipEnd: data.membershipEnd || new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
                  qrToken: data.qrToken || `MBR-${firebaseUser.uid.slice(0, 8).toUpperCase()}`,
                  requestedAt: data.requestedAt || data.createdAt || new Date().toISOString(),
                  ...data,
                });
              } else {
                // First-time user document creation (e.g. Google Sign-In)
                const isMgr = firebaseUser.email === "manager@gympro.com";
                const newProfile = {
                  id: firebaseUser.uid,
                  uid: firebaseUser.uid,
                  name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "Gym Member",
                  email: firebaseUser.email?.toLowerCase(),
                  phone: firebaseUser.phoneNumber || "",
                  phoneNormalized: normalizePhone(firebaseUser.phoneNumber || ""),
                  photo: firebaseUser.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(firebaseUser.displayName || "Member")}&background=2563eb&color=fff`,
                  role: isMgr ? "manager" : "user",
                  status: isMgr ? "approved" : "pending_approval",
                  isApproved: isMgr,
                  isActive: isMgr,
                  membershipType: "monthly",
                  membershipStart: new Date().toISOString().split("T")[0],
                  membershipEnd: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
                  joinedDate: new Date().toISOString().split("T")[0],
                  qrToken: isMgr ? `MGR-${firebaseUser.uid.slice(0, 8).toUpperCase()}` : `MBR-PENDING-${firebaseUser.uid.slice(0, 6).toUpperCase()}`,
                  requestedAt: new Date().toISOString(),
                  createdAt: serverTimestamp(),
                };

                try {
                  await setDoc(userDocRef, newProfile);
                  if (!isMgr) {
                    // Send registration request to manager
                    await setDoc(doc(db, "registrationRequests", firebaseUser.uid), {
                      userId: firebaseUser.uid,
                      name: newProfile.name,
                      email: newProfile.email,
                      phone: newProfile.phone,
                      membershipType: newProfile.membershipType,
                      status: "pending",
                      requestedAt: new Date().toISOString(),
                      createdAt: serverTimestamp(),
                    });
                  }
                  setCurrentUser(newProfile);
                } catch (err) {
                  console.warn("Could not save initial user doc:", err);
                  setCurrentUser(newProfile);
                }
              }
              setLoading(false);
            },
            (err) => {
              console.warn("Firestore user snapshot error:", err.message);
              setLoading(false);
            }
          );
        } catch (err) {
          console.error("Error setting up user listener:", err);
          setCurrentUser(null);
          setLoading(false);
        }
      } else {
        // No authenticated session
        setCurrentUser(null);
        setLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  /**
   * Log in with Email OR Phone Number + Password
   */
  const login = async (identifier, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      const cleanIdent = identifier.trim();
      let emailToUse = cleanIdent;

      // If user typed a phone number instead of an email (does not contain '@')
      if (!cleanIdent.includes("@")) {
        const cleanPhone = cleanIdent.replace(/[^0-9]/g, "");
        let foundEmail = null;

        try {
          const pSnap = await getDoc(doc(db, "phoneIndex", cleanPhone));
          if (pSnap.exists() && pSnap.data().email) {
            foundEmail = pSnap.data().email;
          }
        } catch (e) {}

        if (!foundEmail && cleanPhone.length > 10 && cleanPhone.startsWith("91")) {
          try {
            const pSnap2 = await getDoc(doc(db, "phoneIndex", cleanPhone.slice(2)));
            if (pSnap2.exists() && pSnap2.data().email) {
              foundEmail = pSnap2.data().email;
            }
          } catch (e) {}
        }

        if (!foundEmail) {
          const usersRef = collection(db, "users");
          try {
            const qDirect = query(usersRef, where("phone", "==", cleanIdent));
            const snapDirect = await getDocs(qDirect);
            if (!snapDirect.empty) {
              foundEmail = snapDirect.docs[0].data().email;
            }
          } catch (e) {}
        }

        if (!foundEmail) {
          throw new Error(`No account found registered with phone number "${cleanIdent}". Please register first.`);
        }
        emailToUse = foundEmail;
      }

      const userCredential = await signInWithEmailAndPassword(auth, emailToUse, password);
      return userCredential.user;
    } catch (err) {
      const friendly = getFriendlyAuthError(err);
      setAuthError(friendly);
      throw new Error(friendly);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Register a new user with Firebase email & password
   * Sends approval request to the gym manager
   */
  const signup = async (email, password, extraData = {}) => {
    setLoading(true);
    setAuthError(null);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      if (extraData.name) {
        try {
          await updateAuthProfile(user, { displayName: extraData.name });
        } catch (profileErr) {
          console.warn("Profile update error:", profileErr);
        }
      }

      // Initial user document in Firestore - marked as pending manager verification
      const userDocRef = doc(db, "users", user.uid);
      const newProfile = {
        id: user.uid,
        uid: user.uid,
        name: extraData.name || user.displayName || email.split("@")[0] || "Gym Member",
        email: user.email.toLowerCase(),
        phone: extraData.phone || "",
        phoneNormalized: normalizePhone(extraData.phone || ""),
        photo: `https://ui-avatars.com/api/?name=${encodeURIComponent(extraData.name || "Member")}&background=2563eb&color=fff`,
        role: "user",
        // Manager Verification Workflow
        status: "pending_approval",
        isApproved: false,
        isActive: false, // Inactive until approved by manager
        membershipType: extraData.membershipType || "monthly",
        membershipStart: new Date().toISOString().split("T")[0],
        membershipEnd: new Date(Date.now() + 30 * 86400000).toISOString().split("T")[0],
        requestedAt: new Date().toISOString(),
        qrToken: `MBR-PENDING-${user.uid.slice(0, 6).toUpperCase()}`,
        createdAt: serverTimestamp(),
      };

      try {
        await setDoc(userDocRef, newProfile);
      } catch (err) {
        console.warn("Could not write user doc on signup:", err);
      }

      // Add to phoneIndex for unauthenticated phone login
      const cleanDigits = (extraData.phone || "").replace(/[^0-9]/g, "");
      if (cleanDigits) {
        try {
          await setDoc(doc(db, "phoneIndex", cleanDigits), {
            email: newProfile.email,
            phone: newProfile.phone,
            name: newProfile.name,
            uid: user.uid,
          });
          if (cleanDigits.length === 10) {
            await setDoc(doc(db, "phoneIndex", "91" + cleanDigits), {
              email: newProfile.email,
              phone: newProfile.phone,
              name: newProfile.name,
              uid: user.uid,
            });
          }
        } catch (e) {}
      }

      // Add to registrationRequests collection for manager review
      try {
        const reqRef = doc(db, "registrationRequests", user.uid);
        await setDoc(reqRef, {
          userId: user.uid,
          name: newProfile.name,
          email: newProfile.email,
          phone: newProfile.phone,
          membershipType: newProfile.membershipType,
          status: "pending",
          requestedAt: new Date().toISOString(),
          createdAt: serverTimestamp(),
        });
      } catch (reqErr) {
        console.warn("Could not write registrationRequest:", reqErr);
      }

      // Add notification for manager
      try {
        const notifRef = doc(collection(db, "notifications"));
        await setDoc(notifRef, {
          userId: "manager",
          type: "registration_request",
          title: "New Member Verification Request 📋",
          message: `${newProfile.name} (${newProfile.phone || newProfile.email}) applied for ${newProfile.membershipType} membership.`,
          applicantId: user.uid,
          read: false,
          createdAt: serverTimestamp(),
        });
      } catch (notifErr) {
        console.warn("Could not write manager notification:", notifErr);
      }

      return user;
    } catch (err) {
      const friendly = getFriendlyAuthError(err);
      setAuthError(friendly);
      throw new Error(friendly);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Google Sign-in with Firebase Auth
   */
  const loginWithGoogle = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      return result.user;
    } catch (err) {
      const friendly = getFriendlyAuthError(err);
      setAuthError(friendly);
      throw new Error(friendly);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Setup Recaptcha for Phone Auth
   */
  const setupRecaptcha = (containerId) => {
    if (!window.recaptchaVerifier) {
      window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
        size: "invisible",
        callback: () => {},
      });
    }
    return window.recaptchaVerifier;
  };

  /**
   * Send SMS OTP to phone number
   */
  const sendPhoneOtp = async (phoneNumber, appVerifier) => {
    setLoading(true);
    setAuthError(null);
    try {
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      return confirmationResult;
    } catch (err) {
      const friendly = getFriendlyAuthError(err);
      setAuthError(friendly);
      throw new Error(friendly);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Send Password Reset Email
   */
  const resetPassword = async (email) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      const friendly = getFriendlyAuthError(err);
      setAuthError(friendly);
      throw new Error(friendly);
    }
  };

  /**
   * Logout from Firebase
   */
  const logout = async () => {
    try {
      await fbSignOut(auth);
    } catch (e) {
      console.error("Sign out error:", e);
    }
    setCurrentUser(null);
  };

  /**
   * Update Profile in Firestore
   */
  const updateProfile = async (updates) => {
    if (!currentUser?.uid) return;
    try {
      const userRef = doc(db, "users", currentUser.uid);
      await updateDoc(userRef, updates);
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    } catch (err) {
      console.error("Error updating user profile in Firestore:", err);
      setCurrentUser((prev) => ({ ...prev, ...updates }));
    }
  };

  const actualRole = currentUser?.role || "user";
  const isRealManager = actualRole === "manager" || currentUser?.email === "manager@gympro.com";
  const role = guestPreview && isRealManager ? "user" : actualRole;
  const isManager = role === "manager";
  const isEmployee = role === "employee" || isManager;
  const isUser = role === "user";

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        actualRole,
        isRealManager,
        guestPreview,
        toggleManagerGuestPreview,
        isManager,
        isEmployee,
        isUser,
        login,
        signup,
        loginWithGoogle,
        setupRecaptcha,
        sendPhoneOtp,
        resetPassword,
        logout,
        updateProfile,
        loading,
        authError,
        setAuthError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
