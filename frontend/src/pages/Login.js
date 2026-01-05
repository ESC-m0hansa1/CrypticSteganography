// frontend/src/pages/Login.js
import React, { useState, useRef } from 'react';
import { User, Lock, ArrowRight, CornerUpLeft, Zap, Eye, EyeOff } from 'lucide-react';
import ReCAPTCHA from 'react-google-recaptcha';
import { useNavigate, Link } from 'react-router-dom';

const ACCENT_CLASS = 'text-amber-400';
const BUTTON_GRADIENT = 'from-orange-600 to-amber-500';
// const SHADOW_COLOR = 'shadow-orange-500/50';
const RING_ACCENT = 'focus:ring-amber-400';
const BG_CARD = 'bg-gray-900/90 backdrop-blur-lg border border-gray-700/80';
const TEXT_ACCENT_HOVER = 'hover:text-amber-300';

const SITE_KEY = "6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI";

const PasswordInput = ({ value, onChange, loading }) => {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative">
      <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
      <input
        type={showPassword ? 'text' : 'password'}
        value={value}
        onChange={onChange}
        className={`w-full pl-10 pr-12 py-3 rounded-xl border border-gray-700
                    bg-black/20 text-white placeholder-gray-600 text-base
                    focus:outline-none focus:ring-2 ${RING_ACCENT} focus:border-amber-400`}
        placeholder="••••••••••••••"
        required
        disabled={loading}
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className={`absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-gray-500 ${TEXT_ACCENT_HOVER}`}
      >
        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
      </button>
    </div>
  );
};

const LoginForm = ({ setIsAuthenticated }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpStage, setOtpStage] = useState(false);
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const captchaRef = useRef(null);
  const navigate = useNavigate();

  // ✅ Verify OTP + login
  const verifyOtp = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      // ✅ Store login state
      localStorage.setItem("isAuthenticated", "true");

      // ✅ Store email for inbox feature
      localStorage.setItem("userEmail", email); // <-- DO NOT REMOVE

      setIsAuthenticated(true);
      setSuccess("✅ Login successful!");
      setTimeout(() => navigate("/"), 1200);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Step 1 — password check then send OTP
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');
      if (loading) return;
      setLoading(true);

      if (!email || !password) throw new Error('Enter email & password');

      const token = captchaRef.current?.getValue() || '';
      if (!token) throw new Error('Please complete CAPTCHA');

      const res = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password, reCaptchaToken: token })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || data.message);

      // ✅ Send OTP
      const otpRes = await fetch("http://localhost:5000/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });

      const otpData = await otpRes.json();
      if (!otpRes.ok) throw new Error(otpData.message);

      // ✅ Move to OTP screen + temporarily save email
      localStorage.setItem("userEmail", email);

      setOtpStage(true);
      setSuccess("Password verified ✅ OTP sent to your email");
      captchaRef.current?.reset();
    } catch (err) {
      setError(err.message);
      captchaRef.current?.reset();
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`relative z-20 p-14 w-full max-w-lg rounded-2xl ${BG_CARD}`}>
      <div className="flex flex-col items-center mb-10">
        <Zap className={`w-8 h-8 ${ACCENT_CLASS} mb-3`} />
        <h1 className="text-4xl font-light tracking-widest text-white mb-2 uppercase">ACCOUNT ACCESS</h1>
        <p className="text-sm font-light text-gray-500 uppercase">High-security authentication</p>
      </div>

      {(error || success) && (
        <div className={`p-3 mb-6 text-sm rounded-lg border ${
          error ? 'text-red-300 bg-red-900/40 border-red-600/50' :
          'text-green-300 bg-green-900/40 border-green-600/50'}`}>
          {error || success}
        </div>
      )}

      {/* email */}
      <div className="mb-8">
        <label className="block mb-2 text-xs text-gray-400 uppercase">Email</label>
        <div className="relative">
          <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 pr-4 py-3 rounded-xl border bg-black/20 text-white"
            required
            disabled={loading || otpStage}
          />
        </div>
      </div>

      {/* password OR otp */}
      {!otpStage ? (
        <>
          <div className="mb-8">
            <label className="block mb-2 text-xs text-gray-400 uppercase">Password</label>
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} loading={loading} />
          </div>

          <div className="text-right -mt-4 mb-8">
            <Link to="/forgot-password" className={`text-sm text-gray-500 ${TEXT_ACCENT_HOVER}`}>
              Forgot password?
            </Link>
          </div>

          <div className="mb-8 flex justify-center">
            <ReCAPTCHA sitekey={SITE_KEY} ref={captchaRef} theme="light" />
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 rounded-xl font-bold text-lg ${
              loading ? 'bg-gray-700 text-gray-400'
              : `bg-gradient-to-r ${BUTTON_GRADIENT} text-black`
            }`}
          >
            {loading ?
              <span className="flex items-center justify-center">
                <CornerUpLeft className="w-5 h-5 mr-2 animate-spin" /> Authenticating...
              </span> :
              <>Proceed Securely <ArrowRight className="w-4 h-4 ml-3" /></>
            }
          </button>
        </>
      ) : (
        <div className="mb-8">
          <label className="block mb-2 text-xs text-gray-400 uppercase">Enter OTP</label>
          <input
            type="text"
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
            className="w-full pl-3 pr-4 py-3 rounded-xl border bg-black/20 text-white"
            placeholder="6-digit OTP"
          />
          <button
            type="button"
            onClick={verifyOtp}
            className="mt-4 w-full py-3 bg-green-500 rounded-xl font-bold text-black"
            disabled={loading}
          >
            Verify OTP & Login
          </button>
        </div>
      )}

      <p className="mt-10 text-center text-sm text-gray-500">
        Don't have an account?{" "}
        <Link to="/register" className={`${ACCENT_CLASS} font-semibold ${TEXT_ACCENT_HOVER}`}>
          Register
        </Link>
      </p>
    </form>
  );
};

const Login = ({ setIsAuthenticated }) => (
  <div className="relative flex items-center justify-center min-h-screen p-4 bg-gray-950">
    <div className="absolute inset-0 bg-gradient-to-t from-black via-gray-950/90 to-gray-900" />
    <div className="absolute w-[1000px] h-[1000px] rounded-full blur-3xl opacity-20 bg-amber-700/5 animate-pulse-slow" />
    <LoginForm setIsAuthenticated={setIsAuthenticated} />
  </div>
);

export default Login;
