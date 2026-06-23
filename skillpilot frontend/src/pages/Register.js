import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FiMail, FiLock, FiUser, FiArrowRight, FiActivity } from "react-icons/fi";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name || !email || !password) {
      toast.warn("⚠️ All fields are required to proceed.");
      return;
    }

    try {
      setLoading(true);
      const res = await axios.post("http://localhost:5000/api/auth/register", {
        name,
        email,
        password,
        role: "employee", // 🔒 Force employee role
      });

      toast.success("✅ Registration Successful! Welcome to SkillPilot.");

      setTimeout(() => {
        navigate("/login");
      }, 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "❌ Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-[#060b13] text-slate-200">
      <ToastContainer theme="dark" position="top-right" autoClose={2000} />

      {/* LEFT SIDE: BRANDING & ILLUSTRATION */}
      <div className="hidden lg:flex w-1/2 bg-[#0a0f1a] relative flex-col items-center justify-center p-12 overflow-hidden border-r border-slate-800">
        {/* Decorative background glow */}
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-600/10 rounded-full blur-[120px]" />
        
        <div className="relative z-10 text-center animate-in fade-in slide-in-from-left-8 duration-700">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-[0.2em] mb-6">
            <FiActivity className="animate-pulse" /> SkillPilot v3.0
          </div>
          
          <h1 className="text-5xl font-black text-white mb-4 tracking-tight">
            Start Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-400">Journey.</span>
          </h1>

          <p className="text-slate-400 mb-10 text-lg max-w-sm mx-auto">
            Join the unified engine for employee training and skill mastery.
          </p>

          <img
            src="https://cdni.iconscout.com/illustration/premium/thumb/online-education-2974808-2477355.png"
            alt="Register Illustration"
            className="w-[450px] drop-shadow-[0_20px_50px_rgba(34,211,238,0.2)] hover:scale-105 transition-transform duration-700"
          />

          <div className="mt-12 flex justify-center gap-8 text-slate-500 font-mono text-xs tracking-widest uppercase">
            <span>Analyze</span>
            <span className="text-cyan-500">•</span>
            <span>Skill</span>
            <span className="text-cyan-500">•</span>
            <span>Mastery</span>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE: REGISTER FORM */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 relative">
        <div className="absolute top-3/4 right-1/4 w-64 h-64 bg-indigo-600/10 rounded-full blur-[120px]" />
        
        <div className="bg-[#0f172a] border border-slate-800 shadow-2xl rounded-[2.5rem] p-10 w-full max-w-md relative z-10 animate-in fade-in zoom-in-95 duration-500">
          <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
            Create Account
          </h2>
          <p className="text-slate-400 mb-8 text-sm">
            Please enter your details to set up your profile.
          </p>

          <form onSubmit={handleRegister} className="space-y-6">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">
                Full Name
              </label>
              <div className="relative group">
                <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                <input
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-[#060b13] border border-slate-700 pl-12 pr-4 py-4 rounded-2xl text-white focus:ring-2 ring-cyan-500/50 outline-none transition-all placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">
                Work Email
              </label>
              <div className="relative group">
                <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#060b13] border border-slate-700 pl-12 pr-4 py-4 rounded-2xl text-white focus:ring-2 ring-cyan-500/50 outline-none transition-all placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-widest ml-1">
                Secure Password
              </label>
              <div className="relative group">
                <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" />
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#060b13] border border-slate-700 pl-12 pr-4 py-4 rounded-2xl text-white focus:ring-2 ring-cyan-500/50 outline-none transition-all placeholder:text-slate-600"
                  required
                />
              </div>
            </div>

            {/* Terms */}
            <label className="flex items-center gap-3 text-xs text-slate-400 cursor-pointer w-fit group">
              <input type="checkbox" required className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-cyan-600 focus:ring-cyan-500 accent-cyan-500" />
              <span className="group-hover:text-slate-200 transition-colors">I agree to the Terms of Service</span>
            </label>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyan-600 to-indigo-600 hover:from-cyan-500 hover:to-indigo-500 text-white py-4 rounded-2xl transition-all font-black shadow-xl shadow-cyan-900/20 flex items-center justify-center gap-2 group disabled:opacity-50"
            >
              {loading ? "INITIALIZING..." : "CREATE ACCOUNT"} 
              {!loading && <FiArrowRight className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          {/* Login Link */}
          <p className="text-center text-sm mt-8 text-slate-500">
            Already a member?{" "}
            <span
              onClick={() => navigate("/login")}
              className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors cursor-pointer"
            >
              Sign In
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;