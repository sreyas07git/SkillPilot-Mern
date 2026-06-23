import React from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FiRefreshCcw, FiHome, FiAward, FiCheckCircle, FiXCircle, FiBarChart2 } from "react-icons/fi";

const AptitudeResult = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const result = location.state;

  if (!result) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#060b13] text-white">
        <FiXCircle className="text-red-500 text-5xl mb-4" />
        <p className="text-slate-400 font-bold uppercase tracking-widest">No result found</p>
        <button onClick={() => navigate("/employee")} className="mt-6 text-cyan-400 underline">Return Home</button>
      </div>
    );
  }

  const getStatus = () => {
    if (result.score >= 80) return { label: "Excellent", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" };
    if (result.score >= 60) return { label: "Good", color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20" };
    return { label: "Needs Improvement", color: "text-rose-400", bg: "bg-rose-500/10", border: "border-rose-500/20" };
  };

  const status = getStatus();

  // Circular progress math
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (result.score / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#060b13] text-slate-200 p-6 flex items-center justify-center relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-4xl opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-cyan-500 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600 blur-[120px] rounded-full"></div>
      </div>

      <div className="max-w-4xl w-full relative z-10 animate-in fade-in zoom-in-95 duration-700">
        <div className="bg-[#0f172a]/80 backdrop-blur-xl border border-slate-800 rounded-[2.5rem] p-8 md:p-12 shadow-2xl">
          
          {/* HEADER */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/50 border border-slate-700 text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6">
              <FiAward className="text-cyan-400" /> Assessment Complete
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight mb-4">
              Aptitude <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500 italic">Report.</span>
            </h1>
          </div>

          <div className="grid md:grid-cols-2 gap-12 items-center">
            
            {/* LEFT: VISUAL SCORE */}
            <div className="flex flex-col items-center justify-center bg-[#060b13]/50 rounded-[2rem] p-10 border border-slate-800/50">
              <div className="relative mb-6">
                <svg width="180" height="180" className="transform -rotate-90">
                  <circle stroke="#1e293b" fill="transparent" strokeWidth="12" r={radius} cx="90" cy="90" />
                  <circle 
                    stroke="url(#scoreGrad)" 
                    fill="transparent" 
                    strokeWidth="12" 
                    strokeLinecap="round" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={offset} 
                    r={radius} cx="90" cy="90" 
                    className="transition-all duration-1000 ease-out"
                  />
                  <defs>
                    <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#22d3ee" />
                      <stop offset="100%" stopColor="#6366f1" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-5xl font-black text-white">{result.score}%</span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Final Score</span>
                </div>
              </div>
              <div className={`px-6 py-2 rounded-xl font-black text-sm uppercase tracking-tighter ${status.bg} ${status.color} border ${status.border}`}>
                {status.label}
              </div>
            </div>

            {/* RIGHT: DETAILED STATS */}
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <StatBox label="Total" value={result.total} icon={<FiBarChart2 />} />
                <StatBox label="Correct" value={result.correct} color="text-emerald-400" icon={<FiCheckCircle />} />
                <StatBox label="Accuracy" value={`${Math.round((result.correct/result.total)*100)}%`} icon={<FiAward />} />
                <StatBox label="Incorrect" value={result.total - result.correct} color="text-rose-400" icon={<FiXCircle />} />
              </div>

              {/* FEEDBACK BOX */}
              <div className={`p-6 rounded-2xl border ${status.border} ${status.bg} transition-all`}>
                <h4 className={`text-xs font-black uppercase tracking-widest mb-2 ${status.color}`}>Analysis</h4>
                <p className="text-sm leading-relaxed text-slate-300">
                  {result.score >= 80 ? "Your logical reasoning is in the top percentile. You demonstrate exceptional ability to solve complex patterns." :
                   result.score >= 60 ? "Solid performance. You have a firm grasp of the core concepts but could benefit from faster processing speed." :
                   "Focus on improving your fundamental logic and speed. Consistency in practice will bridge this gap."}
                </p>
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex flex-col sm:flex-row justify-center gap-4 mt-12 pt-8 border-t border-slate-800/50">
            <button
              onClick={() => navigate("/employee/aptitude-test")}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-white text-black rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-cyan-400 transition-all hover:scale-105 active:scale-95 shadow-xl shadow-cyan-500/10"
            >
              <FiRefreshCcw /> Retake Assessment
            </button>
            <button
              onClick={() => navigate("/employee")}
              className="flex items-center justify-center gap-2 px-8 py-4 bg-slate-800 text-white rounded-2xl font-black text-sm uppercase tracking-widest hover:bg-slate-700 transition-all active:scale-95"
            >
              <FiHome /> Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* Internal Stat Component */
const StatBox = ({ label, value, color = "text-white", icon }) => (
  <div className="bg-[#060b13]/50 border border-slate-800 p-5 rounded-2xl hover:border-slate-700 transition-colors group">
    <div className="text-slate-600 mb-2 group-hover:text-cyan-400 transition-colors">{icon}</div>
    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{label}</p>
    <p className={`text-2xl font-black ${color}`}>{value}</p>
  </div>
);

export default AptitudeResult;