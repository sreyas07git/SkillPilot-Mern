import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FiMail, FiLock, FiArrowRight, FiActivity } from "react-icons/fi";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      const { accessToken, refreshToken, user } = res.data;

      localStorage.setItem("token", accessToken);
      localStorage.setItem("refreshToken", refreshToken);
      localStorage.setItem("userName", user.name);
      localStorage.setItem("role", user.role);

      toast.success("✅ Access Granted. Welcome back!");

      setTimeout(() => {
        if (user.role === "admin") {
          navigate("/admin");
        } else {
          navigate("/employee");
        }
      }, 1000);
    } catch (err) {
      toast.error(err.response?.data?.message || "❌ Identity verification failed");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#060b13] text-slate-200">
      <ToastContainer theme="dark" position="top-right" autoClose={2000} />

      {/* LEFT SIDE: BRANDING & ILLUSTRATION */}
      <div className="hidden lg:flex w-1/2 bg-[#0a0f1a] relative flex-col items-center justify-center p-12 overflow-hidden border-r border-slate-800">
        {/* Decorative background glow */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-indigo-600/10 rounded-full blur-[120px]" />
        
        <div className="relative z-10 text-center animate-in fade-in slide-in-from-left-8 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-bold uppercase tracking-[0.2em] mb-6">
            <FiActivity className="animate-pulse" /> SkillPilot v3.0
          </div>
          
          <h1 className="text-5xl font-black text-white mb-4 tracking-tight">
            Elevate Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Potential.</span>
          </h1>

          <p className="text-slate-400 mb-10 text-lg max-w-sm">
            The unified engine for employee training and skill mastery.
          </p>

          <img
            src="https://cdni.iconscout.com/illustration/premium/thumb/online-education-2974808-2477355.png"
            alt="Login Illustration"
            className="w-[450px] drop-shadow-[0_20px_50px_rgba(79,70,229,0.2)] hover:scale-105 transition-transform duration-700"
          />

          <div className="mt-12 flex gap-8 text-slate-500 font-mono text-xs tracking-widest uppercase">
            <span>Learn</span>
            <span className="text-indigo-500">•</span>
            <span>Upskill</span>
            <span className="text-indigo-500">•</span>
            <span>Grow</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: LOGIN FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative">
        <div className="absolute top-3/4 right-1/4 w-64 h-64 bg-cyan-600/10 rounded-full blur-[120px]" />
        
        <div className="bg-[#0f172a] border border-slate-800 shadow-2xl rounded-[2.5rem] p-10 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-500">
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Welcome back
          </h2>
          <p className="text-slate-400 mb-8 text-sm">
            Enter your credentials to access the studio.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">
                Email Address
              </label>
              <div className="relative group">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#060b13] border border-slate-700 pl-12 pr-4 py-4 rounded-2xl text-white focus:ring-2 ring-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <div className="flex justify-between items-center px-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">
                  Password
                </label>
                <a href="/forgot-password" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors font-semibold">
                  Forgot?
                </a>
              </div>
              <div className="relative group">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#060b13] border border-slate-700 pl-12 pr-4 py-4 rounded-2xl text-white focus:ring-2 ring-indigo-500/50 outline-none transition-all placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            {/* Remember Me */}
            <label className="flex items-center gap-3 text-sm text-slate-400 cursor-pointer w-fit group">
              <input type="checkbox" className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-[#0f172a] accent-indigo-500" />
              <span className="group-hover:text-slate-200 transition-colors">Keep me signed in</span>
            </label>

            {/* Button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white py-4 rounded-2xl transition-all font-black shadow-xl shadow-indigo-900/20 flex items-center justify-center gap-2 group"
            >
              AUTHENTICATE <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
            </button>
          </form>

          {/* Register Link */}
          <p className="text-center text-sm mt-8 text-slate-500">
            New to the platform?{" "}
            <a
              href="/register"
              className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors"
            >
              Request Access
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;