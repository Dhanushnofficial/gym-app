import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyACjOAnb93PPF_z8nLy26m4fZl0wVN9HBQ",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "gym-l-24.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "gym-l-24",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "gym-l-24.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "1026003224326",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:1026003224326:web:3123df592fab22642f4087",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-YSQLHRF4XQ",
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Initialize Analytics
let analytics = null;
if (typeof window !== "undefined") {
  try {
    analytics = getAnalytics(app);
  } catch (err) {
    console.debug("Firebase Analytics initialization skipped:", err);
  }
}

// Check if credentials are real user credentials or placeholders
export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes("DemoKey")
);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const googleProvider = new GoogleAuthProvider();
export { analytics, app };

export default app;
