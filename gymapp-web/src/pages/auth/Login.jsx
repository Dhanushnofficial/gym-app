import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { 
  Dumbbell, 
  Mail, 
  Lock, 
  User, 
  Phone, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  KeyRound, 
  Sparkles,
  Smartphone,
  ShieldCheck,
  Clock
} from "lucide-react";

export default function Login() {
  const { 
    login, 
    signup, 
    loginWithGoogle, 
    setupRecaptcha, 
    sendPhoneOtp, 
    resetPassword, 
    authError, 
    setAuthError, 
    loading 
  } = useAuth();

  // Mode: "signin" | "register" | "phone_otp" | "forgot"
  const [mode, setMode] = useState("signin");

  // Form Fields
  const [identifier, setIdentifier] = useState(""); // Email OR Phone
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Register Fields
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPlan, setRegPlan] = useState("monthly");
  const [regPassword, setRegPassword] = useState("");
  const [regConfirmPassword, setRegConfirmPassword] = useState("");

  // Phone OTP Sign-In State
  const [otpPhone, setOtpPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [otpSent, setOtpSent] = useState(false);

  // Forgot Password Field
  const [resetEmail, setResetEmail] = useState("");

  // UI state
  const [localError, setLocalError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearMessages = () => {
    setLocalError("");
    setSuccessMsg("");
    if (setAuthError) setAuthError(null);
  };

  const handleTabChange = (newMode) => {
    clearMessages();
    setMode(newMode);
  };

  // ---------------- SIGN IN (Email OR Phone Number + Password) ----------------
  const handleSignIn = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!identifier.trim() || !password) {
      setLocalError("Please enter your email or phone number and your password.");
      return;
    }

    try {
      setIsSubmitting(true);
      await login(identifier, password);
    } catch (err) {
      setLocalError(err.message || "Failed to sign in. Please verify your credentials.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------- REGISTER NEW USER (Routed to Manager for Verification) ----------------
  const handleRegister = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!regName.trim() || !regEmail.trim() || !regPhone.trim() || !regPassword) {
      setLocalError("Please fill out all required fields.");
      return;
    }
    if (regPassword.length < 6) {
      setLocalError("Password must be at least 6 characters.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setLocalError("Passwords do not match. Please verify.");
      return;
    }

    try {
      setIsSubmitting(true);
      await signup(regEmail, regPassword, {
        name: regName.trim(),
        phone: regPhone.trim(),
        membershipType: regPlan,
      });
      // The signup function sets status: 'pending_approval'
      // App.jsx will automatically route to VerificationPending screen
    } catch (err) {
      setLocalError(err.message || "Failed to submit registration request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------- PHONE OTP FLOW ----------------
  const handleSendOtp = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!otpPhone.trim()) {
      setLocalError("Please enter your phone number with country code (e.g. +1... or +91...)");
      return;
    }

    try {
      setIsSubmitting(true);
      const appVerifier = setupRecaptcha("recaptcha-container");
      const confirmation = await sendPhoneOtp(otpPhone.trim(), appVerifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      setSuccessMsg(`Verification code sent via SMS to ${otpPhone.trim()}.`);
    } catch (err) {
      setLocalError(err.message || "Failed to send verification SMS.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!otpCode.trim() || !confirmationResult) {
      setLocalError("Please enter the 6-digit SMS verification code.");
      return;
    }

    try {
      setIsSubmitting(true);
      await confirmationResult.confirm(otpCode.trim());
    } catch (err) {
      setLocalError("Invalid or expired verification code.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------- GOOGLE SIGN IN ----------------
  const handleGoogleSignIn = async () => {
    clearMessages();
    try {
      setIsSubmitting(true);
      await loginWithGoogle();
    } catch (err) {
      setLocalError(err.message || "Google sign-in failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ---------------- FORGOT PASSWORD ----------------
  const handleResetPassword = async (e) => {
    e.preventDefault();
    clearMessages();

    if (!resetEmail.trim()) {
      setLocalError("Please enter your registered email address.");
      return;
    }

    try {
      setIsSubmitting(true);
      await resetPassword(resetEmail);
      setSuccessMsg(`Password reset link sent to ${resetEmail.trim()}. Check your inbox.`);
    } catch (err) {
      setLocalError(err.message || "Failed to send reset link.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const displayedError = localError || authError;

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-[#0A0A0A] p-4 text-slate-100 relative overflow-hidden select-none">
      {/* Background glow accents */}
      <div className="absolute top-1/4 left-1/4 h-96 w-96 rounded-full bg-blue-600/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 h-96 w-96 rounded-full bg-indigo-600/10 blur-[130px] pointer-events-none" />

      {/* Invisible container for Phone Recaptcha */}
      <div id="recaptcha-container"></div>

      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#121212]/95 p-6 sm:p-8 shadow-2xl backdrop-blur-xl relative z-10 animate-in fade-in zoom-in-95 duration-200">
        {/* Brand Header */}
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 shadow-xl shadow-blue-500/25 mb-3.5">
            <Dumbbell className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <span>GYMPRO</span>
            <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[10px] font-bold text-blue-400">
              PROD
            </span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {mode === "signin" && "Sign in with Email or Phone Number and Password"}
            {mode === "register" && "Register new gym account (Verified by Manager)"}
            {mode === "phone_otp" && "Sign in using SMS One-Time Password"}
            {mode === "forgot" && "Reset your account password"}
          </p>
        </div>

        {/* Primary Auth Tabs (Sign In / Register) */}
        {(mode === "signin" || mode === "register") && (
          <div className="mt-6 flex rounded-xl border border-white/10 bg-[#181818] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => handleTabChange("signin")}
              className={`flex-1 rounded-lg py-2 transition-all ${
                mode === "signin"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => handleTabChange("register")}
              className={`flex-1 rounded-lg py-2 transition-all ${
                mode === "register"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-600/30"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Register New Member
            </button>
          </div>
        )}

        {/* Error Alert */}
        {displayedError && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-950/30 p-3 text-xs text-red-300 animate-in fade-in">
            <AlertCircle className="h-4 w-4 flex-shrink-0 text-red-400 mt-0.5" />
            <div className="flex-1 leading-relaxed">{displayedError}</div>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3 text-xs text-emerald-300 animate-in fade-in">
            <CheckCircle2 className="h-4 w-4 flex-shrink-0 text-emerald-400 mt-0.5" />
            <div className="flex-1 leading-relaxed">{successMsg}</div>
          </div>
        )}

        {/* ==============================================================
            1. SIGN IN (EMAIL OR PHONE NUMBER + PASSWORD)
           ============================================================== */}
        {mode === "signin" && (
          <form onSubmit={handleSignIn} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="block font-medium text-slate-400 mb-1">
                Email Address or Phone Number
              </label>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                {identifier.includes("@") ? (
                  <Mail className="h-4 w-4 text-slate-400 flex-shrink-0" />
                ) : (
                  <Phone className="h-4 w-4 text-slate-400 flex-shrink-0" />
                )}
                <input
                  required
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="e.g. member@gympro.com or +1 555-234-5678"
                  className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                />
              </div>
              <p className="mt-1 text-[10px] text-slate-500">
                You can log in with your registered email or phone number.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-medium text-slate-400">Password</label>
                <button
                  type="button"
                  onClick={() => handleTabChange("forgot")}
                  className="text-[11px] text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                <Lock className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <input
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 active:scale-[0.99] transition-all disabled:opacity-60"
            >
              {isSubmitting || loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>

            {/* Quick Switch to SMS OTP */}
            <div className="pt-1 text-center">
              <button
                type="button"
                onClick={() => handleTabChange("phone_otp")}
                className="text-[11px] text-slate-400 hover:text-blue-400 transition-colors inline-flex items-center gap-1.5"
              >
                <Smartphone className="h-3.5 w-3.5" />
                <span>Or sign in with Phone SMS OTP</span>
              </button>
            </div>
          </form>
        )}

        {/* ==============================================================
            2. REGISTER NEW MEMBER (ROUTED TO MANAGER FOR VERIFICATION)
           ============================================================== */}
        {mode === "register" && (
          <form onSubmit={handleRegister} className="mt-5 space-y-3.5 text-xs">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Full Name *</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                <User className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <input
                  required
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="e.g. John Connor"
                  className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-400 mb-1">Email Address *</label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                  <Mail className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <input
                    required
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="john@example.com"
                    className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-400 mb-1">Phone Number *</label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                  <Phone className="h-4 w-4 text-slate-400 flex-shrink-0" />
                  <input
                    required
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+1 (555) 000-0000"
                    className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-400 mb-1">Target Membership Plan</label>
              <select
                value={regPlan}
                onChange={(e) => setRegPlan(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2.5 text-white outline-none focus:border-blue-500 text-xs"
              >
                <option value="monthly">Monthly Membership (₹1,500/mo)</option>
                <option value="quarterly">Quarterly Membership (₹4,000/3mo)</option>
                <option value="yearly">Yearly Membership (₹12,000/yr)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block font-medium text-slate-400 mb-1">Password *</label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                  <Lock className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-400 mb-1">Confirm *</label>
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                  <Lock className="h-3.5 w-3.5 text-slate-400 flex-shrink-0" />
                  <input
                    required
                    type={showPassword ? "text" : "password"}
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                    placeholder="Repeat"
                    className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Manager Verification Notice */}
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-[11px] text-amber-300 flex items-start gap-2.5">
              <Clock className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="leading-relaxed">
                <strong>Manager Verification Required:</strong> Your application request will be sent directly to the Gym Manager for review. Your gym access and QR pass will activate upon approval.
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 active:scale-[0.99] transition-all disabled:opacity-60"
            >
              {isSubmitting || loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <span>Submit Registration Request</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* ==============================================================
            3. PHONE SMS OTP SIGN-IN (FIREBASE PHONE AUTH)
           ============================================================== */}
        {mode === "phone_otp" && (
          <div className="mt-5 space-y-4 text-xs">
            {!otpSent ? (
              <form onSubmit={handleSendOtp} className="space-y-4">
                <div>
                  <label className="block font-medium text-slate-400 mb-1">
                    Phone Number (with Country Code)
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                    <Phone className="h-4 w-4 text-slate-400 flex-shrink-0" />
                    <input
                      required
                      type="tel"
                      value={otpPhone}
                      onChange={(e) => setOtpPhone(e.target.value)}
                      placeholder="+1 (555) 234-5678 or +91 9876543210"
                      className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-slate-500">
                    We will send a 6-digit SMS verification code to this number.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <Smartphone className="h-4 w-4" />
                      <span>Send SMS Verification Code</span>
                    </>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="space-y-4">
                <div>
                  <label className="block font-medium text-slate-400 mb-1">
                    Enter 6-Digit SMS Code
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                    <KeyRound className="h-4 w-4 text-slate-400 flex-shrink-0" />
                    <input
                      required
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="w-full bg-transparent outline-none placeholder:text-slate-600 text-center tracking-widest text-sm font-bold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting || loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all disabled:opacity-60"
                >
                  {isSubmitting ? (
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  ) : (
                    <>
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Verify & Sign In</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="block w-full text-center text-xs text-slate-400 hover:text-white"
                >
                  Change phone number
                </button>
              </form>
            )}

            <button
              type="button"
              onClick={() => handleTabChange("signin")}
              className="block w-full text-center text-xs text-slate-400 hover:text-white pt-2"
            >
              ← Back to Email / Password Sign In
            </button>
          </div>
        )}

        {/* ==============================================================
            4. FORGOT PASSWORD
           ============================================================== */}
        {mode === "forgot" && (
          <form onSubmit={handleResetPassword} className="mt-5 space-y-4 text-xs">
            <div>
              <label className="block font-medium text-slate-400 mb-1">Registered Email Address</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1A] px-3.5 py-2.5 text-white focus-within:border-blue-500 transition-colors">
                <Mail className="h-4 w-4 text-slate-400 flex-shrink-0" />
                <input
                  required
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="your.email@example.com"
                  className="w-full bg-transparent outline-none placeholder:text-slate-600 text-xs"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-xs font-bold text-white shadow-xl shadow-blue-600/30 hover:bg-blue-500 transition-all disabled:opacity-60"
            >
              {isSubmitting ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  <span>Send Password Reset Email</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleTabChange("signin")}
              className="block w-full text-center text-xs text-slate-400 hover:text-white transition-colors"
            >
              ← Back to Sign In
            </button>
          </form>
        )}

        {/* ==============================================================
            5. GOOGLE SIGN-IN BUTTON
           ============================================================== */}
        {(mode === "signin" || mode === "register") && (
          <>
            <div className="relative my-4">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/10" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider">
                <span className="bg-[#121212] px-3 text-slate-500">Or continue with</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={isSubmitting || loading}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-[#181818] py-2.5 text-xs font-semibold text-slate-200 hover:bg-white/5 active:scale-[0.99] transition-all disabled:opacity-60"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.99 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
