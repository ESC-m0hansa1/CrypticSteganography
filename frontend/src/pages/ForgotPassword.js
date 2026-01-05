// frontend/src/pages/ForgotPassword.js
import React, { useState } from "react";
import axios from "axios";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const res = await axios.post("http://localhost:5000/api/forgot-password", {
        email,
      });

      if (res.data.message) {
        setMessage(res.data.message);
      }
    } catch (err) {
      setError(
        err.response?.data?.error || "Something went wrong. Please try again."
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-900 via-slate-900 to-cyan-900">
      <div className="bg-slate-900/90 p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex flex-col items-center">
          <div className="p-3 bg-yellow-500/20 rounded-full mb-4">
            <span role="img" aria-label="mail" className="text-yellow-400 text-2xl">✉️</span>
          </div>
          <h2 className="text-2xl font-bold text-white">Forgot Password</h2>
          <p className="text-gray-400 text-sm mt-1">
            Enter your email and we’ll send you a reset link.
          </p>
        </div>

        {error && (
          <div className="mt-4 p-2 text-sm text-yellow-600 bg-yellow-200/80 rounded">
            {error}
          </div>
        )}
        {message && (
          <div className="mt-4 p-2 text-sm text-green-600 bg-green-200/80 rounded">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300">Email</label>
            <input
              type="email"
              className="mt-1 block w-full p-2 rounded-lg bg-slate-800 text-white border border-gray-700 focus:ring-2 focus:ring-cyan-500 focus:outline-none"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold shadow-md hover:scale-[1.02] transition-transform"
          >
            Send Reset Link
          </button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;
