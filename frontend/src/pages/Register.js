// frontend/src/pages/Register.js
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { User, Mail, Lock, Zap, Phone, Eye, EyeOff, CheckCircle } from "lucide-react";

// --- Global Style Constants ---
const ACCENT_CLASS = "text-amber-400";
const BUTTON_GRADIENT = "from-orange-600 to-amber-500";
const SHADOW_COLOR = "shadow-orange-500/50";
const RING_ACCENT = "focus:ring-amber-400";
const BG_CARD = "bg-gray-900/90 backdrop-blur-lg border border-gray-700/80";
const TEXT_ACCENT_HOVER = "hover:text-amber-300";

// --- Password Input ---
const PasswordInput = ({ value, onChange, loading }) => {
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="relative">
      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
      <input
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={onChange}
        className={`w-full pl-10 pr-12 py-3 rounded-xl border border-gray-700
                    bg-black/20 text-white placeholder-gray-600 text-base
                    focus:outline-none focus:ring-2 ${RING_ACCENT} focus:border-amber-400 transition-all duration-300`}
        placeholder="Create a secure password"
        required
        disabled={loading}
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 ${TEXT_ACCENT_HOVER} transition duration-150 focus:outline-none`}
        aria-label={showPassword ? "Hide password" : "Show password"}
      >
        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
};

// --- Password Checker ---
const PasswordChecker = ({ password }) => {
  const checks = [
    { label: "Minimum 8 characters", valid: password.length >= 8 },
    { label: "One uppercase letter (A-Z)", valid: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", valid: /[a-z]/.test(password) },
    { label: "One digit (0-9)", valid: /[0-9]/.test(password) },
    { label: "One special character (!@#...)", valid: /[^A-Za-z0-9]/.test(password) },
  ];

  return (
    <div className="mt-4 grid grid-cols-2 gap-y-1 gap-x-4 text-xs font-medium">
      {checks.map((check, index) => (
        <div
          key={index}
          className={`flex items-center transition-colors duration-200 ${
            check.valid ? "text-green-400" : "text-red-400/70"
          }`}
        >
          <CheckCircle className={`w-3 h-3 mr-1 ${check.valid ? "opacity-100" : "opacity-50"}`} />
          {check.label}
        </div>
      ))}
    </div>
  );
};

// --- Main Register Page ---
const RegisterPage = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const isPasswordSecure = () => {
    return (
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /[0-9]/.test(password) &&
      /[^A-Za-z0-9]/.test(password)
    );
  };

  const isFormValid = isPasswordSecure() && name && email && phone;

  const handleRegister = async (e) => {
    e.preventDefault();
    if (loading) return;

    setError("");
    setSuccess("");
    setLoading(true);

    if (!name || !email || !password || !phone) {
      setError("⚠️ Please fill out all fields.");
      setLoading(false);
      return;
    }

    if (!isPasswordSecure()) {
      setError("⚠️ Password does not meet all security requirements.");
      setLoading(false);
      return;
    }

    // --- AbortController + Timeout ---
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s

    try {
      const res = await fetch("http://localhost:5000/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, phone }),
        signal: controller.signal,
      });

      // Safe JSON parsing
      let data = {};
      try { data = await res.json(); } catch {}

      if (!res.ok) {
        throw new Error(data.error || "⚠️ Registration failed. Try again later.");
      }

      setSuccess("✅ Account created successfully! Redirecting to login...");
      setTimeout(() => navigate("/login"), 1500);

    } catch (err) {
      if (err.name === "AbortError") {
        setError("⚠️ Server took too long to respond. Please try again later.");
      } else {
        setError(err.message || "⚠️ Cannot connect to server. Check your connection.");
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 bg-gray-950 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-t from-black via-gray-950/90 to-gray-900"></div>
      <div className="absolute w-[1000px] h-[1000px] rounded-full filter blur-3xl opacity-20 animate-pulse-slow bg-amber-700/5"></div>
      <div
        className="absolute inset-0 z-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "radial-gradient(#ffffff20 0.5px, transparent 0.5px), radial-gradient(#ffffff20 0.5px, #000000 0.5px)",
          backgroundSize: "30px 30px",
          backgroundPosition: "0 0, 15px 15px",
        }}
      ></div>

      <form
        onSubmit={handleRegister}
        className={`relative z-20 p-10 sm:p-14 w-full max-w-lg rounded-2xl ${BG_CARD} shadow-[0_25px_50px_-12px_rgba(0,0,0,0.95)] shadow-inner shadow-gray-950/70 text-gray-100 transition-all duration-500`}
      >
        {/* Header */}
        <div className="flex flex-col items-center mb-10">
          <Zap className={`w-8 h-8 ${ACCENT_CLASS} mb-3`} />
          <h1 className="text-4xl font-light tracking-widest text-white mb-2 uppercase">
            SECURE SIGNUP
          </h1>
          <p className="text-sm font-light tracking-wider text-gray-500 uppercase">
            Create your protected account
          </p>
        </div>

        {/* Status Messages */}
        {(error || success) && (
          <div
            className={`flex items-center p-3 mb-6 text-sm font-medium rounded-lg border shadow-md transition-all duration-300 ${
              error
                ? "text-red-300 bg-red-900/40 border-red-600/50"
                : "text-green-300 bg-green-900/40 border-green-600/50"
            }`}
          >
            {error || success}
          </div>
        )}

        {/* Name */}
        <div className="mb-6">
          <label className="block mb-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Full Name
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border border-gray-700
                    bg-black/20 text-white placeholder-gray-600 text-base
                    focus:outline-none focus:ring-2 ${RING_ACCENT} focus:border-amber-400 transition-all duration-300`}
              placeholder="Your full name"
              required
              disabled={loading}
            />
          </div>
        </div>

        {/* Email */}
        <div className="mb-6">
          <label className="block mb-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Email Address
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border border-gray-700
                    bg-black/20 text-white placeholder-gray-600 text-base
                    focus:outline-none focus:ring-2 ${RING_ACCENT} focus:border-amber-400 transition-all duration-300`}
              placeholder="user@example.com"
              required
              disabled={loading}
            />
          </div>
        </div>

        {/* Phone */}
        <div className="mb-6">
          <label className="block mb-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Phone Number
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border border-gray-700
                    bg-black/20 text-white placeholder-gray-600 text-base
                    focus:outline-none focus:ring-2 ${RING_ACCENT} focus:border-amber-400 transition-all duration-300`}
              placeholder="e.g. +1 (555) 123-4567"
              required
              disabled={loading}
            />
          </div>
        </div>

        {/* Password */}
        <div className="mb-10">
          <label className="block mb-2 text-xs font-semibold text-gray-400 uppercase tracking-widest">
            Password
          </label>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} loading={loading} />
          <PasswordChecker password={password} />
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading || !isFormValid}
          className={`w-full py-4 rounded-xl font-bold text-lg tracking-wider transition-all duration-300 transform
            ${loading || !isFormValid
              ? "bg-gray-700 text-gray-400 cursor-not-allowed shadow-none"
              : `bg-gradient-to-r ${BUTTON_GRADIENT} text-gray-900 ${SHADOW_COLOR} shadow-2xl hover:scale-[1.01]`
            }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <Zap className="w-5 h-5 mr-2 animate-spin text-gray-900" /> PROCESSING...
            </span>
          ) : (
            <span className="flex items-center justify-center">REGISTER NEW ACCOUNT</span>
          )}
        </button>

        {/* Login Redirect */}
        <p className="mt-10 text-center text-sm font-normal text-gray-500">
          <span className="mr-1">Already registered?</span>
          <Link
            to="/login"
            className={`font-semibold ${ACCENT_CLASS} ${TEXT_ACCENT_HOVER} transition duration-200`}
          >
            LOGIN
          </Link>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;
