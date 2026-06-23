import React, { useEffect, useState } from "react";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import { 
  FiUser, 
  FiMail, 
  FiTarget, 
  FiEdit2, 
  FiCheckCircle, 
  FiActivity, 
  FiCpu, 
  FiBookOpen, 
  FiAward,
  FiX
} from "react-icons/fi";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [skills, setSkills] = useState("");
  const [career, setCareer] = useState("");
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  /* ================= LOAD PROFILE ================= */
  const fetchProfile = async () => {
    try {
      const res = await api.get("/api/users/me/profile");
      setProfile(res.data);
      setSkills(res.data.skills.join(", "));
    } catch {
      toast.error("Failed to load profile");
    }
  };

  const fetchCareer = async () => {
    try {
      const res = await api.get("/api/users/me/recommendation");
      setCareer(res.data.recommendation);
    } catch {} finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      const skillArray = skills
        .split(",")
        .map(s => s.trim())
        .filter(Boolean);

      await api.put("/api/users/me/profile", {
        skills: skillArray,
      });

      toast.success("Profile updated");
      setEditing(false);
      fetchProfile();
      fetchCareer();
    } catch {
      toast.error("Update failed");
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchCareer();
  }, []);

  if (loading) return (
    <div className="min-h-screen bg-[#060b13] flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-cyan-500"></div>
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen bg-[#060b13] flex items-center justify-center text-white">
      <p>No profile found</p>
    </div>
  );

  /* ================= READINESS RING CALC ================= */
  const radius = 60;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (profile.readiness / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#060b13] text-slate-200 p-6 lg:p-10">
      <ToastContainer theme="dark" autoClose={2000} />

      <div className="max-w-7xl mx-auto">
        
        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-12 gap-6">
          <div className="animate-in fade-in slide-in-from-left-4 duration-700">
            <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-3">
              <FiUser className="text-cyan-400" /> My Profile
            </h1>
            <p className="text-slate-400 mt-1">Manage your professional identity and career insights</p>
          </div>

          <button
            onClick={() => setEditing(!editing)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-lg ${
              editing 
                ? "bg-slate-800 text-white hover:bg-slate-700" 
                : "bg-white text-black hover:scale-105 active:scale-95"
            }`}
          >
            {editing ? <><FiX /> Cancel</> : <><FiEdit2 /> Edit Skills</>}
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-8">
          
          {/* LEFT COLUMN: IDENTITY & RING */}
          <div className="lg:col-span-4 space-y-8">
            
            {/* PERSONAL INFO */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-[2rem] p-8 transition-all hover:border-slate-700">
              <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-indigo-500 to-cyan-400 flex items-center justify-center text-3xl font-black text-white mb-6 shadow-xl shadow-indigo-500/20">
                {profile.name[0]}
              </div>
              <div className="space-y-4">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Full Name</p>
                  <p className="text-xl font-bold text-white">{profile.name}</p>
                </div>
                <div className="flex items-center gap-3 text-slate-400">
                  <FiMail className="text-cyan-400" />
                  <span className="text-sm">{profile.email}</span>
                </div>
              </div>
            </div>

            {/* READINESS VISUALIZER */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-[2rem] p-8 flex flex-col items-center justify-center relative overflow-hidden group">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-widest mb-8">Career Readiness</h3>
              
              <div className="relative">
                <svg width="160" height="160" className="transform -rotate-90">
                  <circle
                    stroke="#1e293b"
                    fill="transparent"
                    strokeWidth="12"
                    r={radius}
                    cx="80"
                    cy="80"
                  />
                  <circle
                    stroke="url(#profileGrad)"
                    fill="transparent"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    r={radius}
                    cx="80"
                    cy="80"
                    style={{ transition: "stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)" }}
                  />
                  <defs>
                    <linearGradient id="profileGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-black text-white">{profile.readiness}%</span>
                  <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-tighter">Ready</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: RECOMMENDATION & STATS */}
          <div className="lg:col-span-8 space-y-8">
            
            {/* CAREER CARD */}
            <div className="bg-gradient-to-br from-indigo-600 to-blue-700 rounded-[2rem] p-8 text-white relative overflow-hidden shadow-xl shadow-indigo-900/20">
              <FiTarget className="absolute top-10 right-10 text-white/10 text-9xl pointer-events-none" />
              <div className="relative z-10">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-indigo-200 mb-4">AI Recommended Path</p>
                <h2 className="text-4xl font-black mb-6 leading-tight">
                  {career || "Generating Insight..."}
                </h2>
                
                <div className="flex items-center gap-3">
                  {profile.readiness >= 80 ? (
                    <span className="flex items-center gap-2 bg-green-400/20 text-green-100 px-4 py-2 rounded-full text-sm font-bold border border-green-400/30 backdrop-blur-md">
                      <FiCheckCircle /> Market Ready
                    </span>
                  ) : profile.readiness >= 60 ? (
                    <span className="flex items-center gap-2 bg-yellow-400/20 text-yellow-100 px-4 py-2 rounded-full text-sm font-bold border border-yellow-400/30 backdrop-blur-md">
                      <FiActivity /> Developing Fast
                    </span>
                  ) : (
                    <span className="flex items-center gap-2 bg-red-400/20 text-red-100 px-4 py-2 rounded-full text-sm font-bold border border-red-400/30 backdrop-blur-md">
                      <FiCpu /> Foundation Needed
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* PERFORMANCE GRID */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <ProfileStatCard label="Interview" value={profile.interviewAvg} icon={<FiActivity />} />
              <ProfileStatCard label="Aptitude" value={profile.aptitudeAvg} icon={<FiAward />} />
              <ProfileStatCard label="Course" value={profile.progress} icon={<FiBookOpen />} />
              <ProfileStatCard label="Overall" value={profile.readiness} icon={<FiTarget />} />
            </div>

            {/* SKILLS SECTION */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-[2rem] p-8 transition-all hover:border-slate-700">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <FiCpu className="text-cyan-400" /> Technical Skills
                </h3>
              </div>

              {!editing ? (
                <div className="flex flex-wrap gap-3">
                  {profile.skills.length ? (
                    profile.skills.map((s, i) => (
                      <span
                        key={i}
                        className="bg-[#060b13] border border-slate-800 text-slate-300 px-5 py-2 rounded-xl text-sm font-bold hover:border-cyan-500/50 hover:text-cyan-400 transition-all cursor-default"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <p className="text-slate-500 italic">No skills listed yet.</p>
                  )}
                </div>
              ) : (
                <div className="animate-in fade-in duration-500">
                  <textarea
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    className="w-full bg-[#060b13] border border-slate-800 p-5 rounded-2xl text-white focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 outline-none transition-all"
                    rows="4"
                    placeholder="e.g. React, Node.js, Python, AWS..."
                  />
                  <button
                    onClick={handleSave}
                    className="mt-6 bg-cyan-500 hover:bg-cyan-600 text-[#060b13] px-8 py-3 rounded-xl font-black text-sm transition-all shadow-lg shadow-cyan-500/20"
                  >
                    SAVE CHANGES
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ================= COMPONENT: STAT CARD ================= */
const ProfileStatCard = ({ label, value, icon }) => (
  <div className="bg-[#0f172a] border border-slate-800 p-6 rounded-[2rem] transition-all hover:border-cyan-500/30 group">
    <div className="text-slate-500 mb-3 group-hover:text-cyan-400 transition-colors">{icon}</div>
    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-2xl font-black text-white">{value}%</p>
  </div>
);

export default Profile;