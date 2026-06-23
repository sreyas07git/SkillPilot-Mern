import React, { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import Notifications from "../components/Notifications";
import { 
  FiBookOpen, 
  FiMic, 
  FiAward, 
  FiUsers, 
  FiTrendingUp, 
  FiZap, 
  FiChevronRight, 
  FiActivity 
} from "react-icons/fi";

const EmployeeDashboard = () => {
  const [enrolled, setEnrolled] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [aptitudeAvg, setAptitudeAvg] = useState(0);
  const [onlineCount, setOnlineCount] = useState(0);

  const navigate = useNavigate();
  const userName = localStorage.getItem("userName") || "User";

  /* ================= FETCH DATA ================= */
  const fetchEnrolled = async () => {
    try {
      const [enrollRes, progressRes] = await Promise.all([
        api.get("/api/enrollments"),
        api.get("/api/progress"),
      ]);

      const progressMap = {};
      progressRes.data.forEach(p => {
        progressMap[p.course] = {
          completed: p.status === "completed",
          percent: p.progressPercent || 0
        };
      });

      const merged = enrollRes.data.map(course => ({
        ...course,
        completed: progressMap[course._id]?.completed || false,
        progressPercent: progressMap[course._id]?.percent || 0
      }));

      setEnrolled(merged);
    } catch {
      toast.error("Failed to load courses");
    }
  };

  const fetchInterviewData = async () => {
    try {
      const res = await api.get("/api/interview/my-results");
      setInterviews(res.data || []);
    } catch {}
  };

  const fetchAptitudeData = async () => {
    try {
      const res = await api.get("/api/aptitude/my-results");
      const results = res.data || [];
      if (results.length > 0) {
        const total = results.reduce((sum, r) => sum + r.score, 0);
        setAptitudeAvg(Math.round(total / results.length));
      } else {
        setAptitudeAvg(0);
      }
    } catch {}
  };

  const fetchOnlineUsers = async () => {
    try {
      const res = await api.get("/api/users/online");
      setOnlineCount(res.data.length);
    } catch {}
  };

  useEffect(() => {
    fetchEnrolled();
    fetchInterviewData();
    fetchAptitudeData();
    fetchOnlineUsers();
  }, []);

  /* ================= CALCULATIONS ================= */
  const completedCount = enrolled.filter(c => c.completed).length;
  const progressPercent = enrolled.length ? Math.round((completedCount / enrolled.length) * 100) : 0;
  const avgInterviewScore = interviews.length ? Math.round(interviews.reduce((a, b) => a + b.score, 0) / interviews.length) : 0;

  const readinessScore = Math.min(Math.round(progressPercent * 0.3 + avgInterviewScore * 0.4 + aptitudeAvg * 0.3), 100);
  const momentumScore = Math.min(Math.round(progressPercent * 0.4 + avgInterviewScore * 0.3 + aptitudeAvg * 0.3), 100);

  const getCourseBackground = (title) => {
    const t = title.toLowerCase();
  if (t.includes("react")) return "/course-bg/react.jpg";
  if (t.includes("python")) return "/course-bg/python.jpg";
  if (t.includes("aws")) return "/course-bg/aws.jpg";
  if (t.includes("data")) return "/course-bg/data.jpg";
  if (t.includes("sql")) return "/course-bg/sql.jpg";
  if (t.includes("network")) return "/course-bg/network.jpg";
  if (t.includes("flutter")) return "/course-bg/flutter.jpg";
  if (t.includes("cloud")) return "/course-bg/cloud.jpg";
  if (t.includes("html")) return "/course-bg/html.jpg";
  if (t.includes("css")) return "/course-bg/css.jpg";
  if (t.includes("javascript")) return "/course-bg/javascript.jpg";
  if (t.includes("git")) return "/course-bg/git.jpg";
  if (t.includes("node")) return "/course-bg/node.jpg";
  if (t.includes("mongodb")) return "/course-bg/mongodb.jpg";
  if (t.includes("cloud")) return "/course-bg/cloud.jpg";
  if (t.includes("cloud security")) return "/course-bg/cloudsecurity.jpg";
  if (t.includes("communication")) return "/course-bg/communication.jpg";
  if (t.includes("leadership")) return "/course-bg/leadership.jpg";
  if (t.includes("aws")) return "/course-bg/aws.jpg";
  if (t.includes("azure")) return "/course-bg/azure.jpg";
  if (t.includes("time")) return "/course-bg/time.jpg";
  if (t.includes("teamwork")) return "/course-bg/teamwork.jpg";
    return "/course-bg/default.jpg";
  };

  const getCategoryLabel = (cat) => {
    switch (cat) {
      case "dev": return "Development";
      case "data": return "Data & AI";
      case "cloud": return "Cloud";
      case "soft": return "Soft Skills";
      default: return "General";
    }
  };

  const getCategoryColor = (cat) => {
    switch (cat) {
      case "dev": return "bg-cyan-500/20 text-cyan-400";
      case "data": return "bg-green-500/20 text-green-400";
      case "cloud": return "bg-yellow-500/20 text-yellow-400";
      case "soft": return "bg-purple-500/20 text-purple-400";
      default: return "bg-gray-500/20 text-gray-400";
    }
  };

  /* ================= NEXT BEST ACTION ================= */
  let nextAction = "";
  let actionRoute = "";
  if (progressPercent < 50) {
    nextAction = "Complete more enrolled courses to strengthen your foundation.";
    actionRoute = "/employee/courses";
  } else if (avgInterviewScore < aptitudeAvg) {
    nextAction = "Improve your mock interview performance to boost readiness.";
    actionRoute = "/employee/mock-interview";
  } else if (aptitudeAvg < 60) {
    nextAction = "Strengthen your aptitude performance to increase job readiness.";
    actionRoute = "/employee/aptitude-test";
  } else {
    nextAction = "You're progressing well. Maintain consistency to reach job readiness.";
    actionRoute = "/employee/courses";
  }

  /* ================= UI ================= */
  return (
    <div className="min-h-screen bg-[#060b13] text-slate-200 p-6 lg:p-10">
      <ToastContainer theme="dark" autoClose={2000} />

      {/* HEADER */}
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-10">
          <div className="animate-in fade-in slide-in-from-left-4 duration-700">
            <h1 className="text-4xl font-black text-white tracking-tight">
              Welcome back, <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">{userName}</span> 👋
            </h1>
            <p className="text-slate-400 mt-2 flex items-center gap-2">
              <FiTrendingUp className="text-cyan-400" />
              Your career readiness is currently <span className="text-white font-bold">{readinessScore}%</span>
            </p>
          </div>
          <Notifications />
        </div>

        {/* STATS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          <StatCard title="Course Progress" value={`${progressPercent}%`} icon={<FiBookOpen />} desc="Completed courses" />
          <StatCard title="Interview Avg" value={`${avgInterviewScore}%`} icon={<FiMic />} desc="Performance" />
          <StatCard title="Aptitude Avg" value={`${aptitudeAvg}%`} icon={<FiAward />} desc="Test average" />
          <StatCard title="Online Users" value={onlineCount} icon={<FiUsers />} desc="Active peers" />
          <StatCard title="Readiness" value={`${readinessScore}%`} icon={<FiZap />} desc="Overall fit" highlight />
        </div>

        {/* CAREER INTELLIGENCE PANEL */}
        <div className="mb-12 bg-[#0f172a] border border-slate-800 rounded-[2rem] p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none transition-transform group-hover:scale-110">
            <FiTrendingUp size={120} />
          </div>
          
          <h2 className="text-xl font-bold text-white mb-8 flex items-center gap-2">
            <FiActivity className="text-cyan-400" /> Career Intelligence
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Momentum */}
            <div className="bg-[#060b13] p-6 rounded-2xl border border-slate-800 transition-colors hover:border-slate-700">
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Momentum Score</p>
              <h3 className="text-5xl font-black text-white mb-4">{momentumScore}%</h3>
              <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400" style={{ width: `${momentumScore}%` }} />
              </div>
              <p className="text-[10px] text-slate-500 mt-4 leading-relaxed">
                Calculated from course velocity, interview feedback, and aptitude consistency.
              </p>
            </div>

            {/* Next Action */}
            <div className="bg-[#060b13] p-6 rounded-2xl border border-slate-800 flex flex-col justify-between transition-colors hover:border-slate-700">
              <div>
                <p className="text-xs font-bold text-cyan-400 uppercase tracking-widest mb-2">🎯 Next Best Action</p>
                <p className="text-lg font-medium text-slate-200 leading-snug">
                  {nextAction}
                </p>
              </div>
              <button
                onClick={() => navigate(actionRoute)}
                className="mt-6 w-fit bg-white text-black px-6 py-3 rounded-xl font-black text-sm hover:scale-105 transition-all flex items-center gap-2"
              >
                OPTIMIZE NOW <FiChevronRight />
              </button>
            </div>
          </div>
        </div>

        {/* ACTIVE COURSES */}
        <div>
          <h2 className="text-3xl font-black text-white tracking-tight mb-10">Your Active Paths</h2>

          {enrolled.length ? (
            <div className="grid md:grid-cols-3 gap-10">
              {enrolled.map(course => {
                const progressValue = course.progressPercent || 0;
                return (
                  <div
                    key={course._id}
                    className="group bg-[#0f172a] border border-slate-800 rounded-[2.5rem] overflow-hidden transition-all duration-500 hover:-translate-y-3 hover:border-slate-600 shadow-2xl hover:shadow-cyan-500/5"
                  >
                    {/* IMAGE */}
                    <div
                      className="h-52 bg-cover bg-center relative"
                      style={{ backgroundImage: `url(${getCourseBackground(course.title)})` }}
                    >
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/20 to-transparent" />
                      
                      <span className={`absolute top-6 left-6 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${getCategoryColor(course.category)}`}>
                        {getCategoryLabel(course.category)}
                      </span>

                      {course.completed && (
                        <span className="absolute top-6 right-6 bg-green-500/90 text-white text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-wider backdrop-blur-sm">
                          Completed
                        </span>
                      )}
                    </div>

                    {/* BODY */}
                    <div className="p-8">
                      <h3 className="text-xl font-bold text-white mb-3 group-hover:text-cyan-400 transition-colors">
                        {course.title}
                      </h3>
                      <p className="text-sm text-slate-400 mb-8 line-clamp-2 leading-relaxed">
                        {course.description}
                      </p>

                      <div className="space-y-3 mb-8">
                        <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-widest">
                          <span>Progress</span>
                          <span>{progressValue}%</span>
                        </div>
                        <div className="h-1.5 bg-[#060b13] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-500 to-indigo-500"
                            style={{ width: `${progressValue}%` }}
                          />
                        </div>
                      </div>

                      <button
                        onClick={() => navigate(`/course/${course._id}`)}
                        className="w-full bg-slate-800 text-white py-4 rounded-2xl text-sm font-bold hover:bg-slate-700 transition-all active:scale-95"
                      >
                        CONTINUE LEARNING
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-20 text-center bg-[#0f172a] rounded-[2rem] border border-dashed border-slate-800">
              <p className="text-slate-500 font-bold uppercase tracking-widest">No active enrollments found.</p>
              <button onClick={() => navigate('/employee/courses')} className="mt-4 text-cyan-400 font-black hover:underline">Explore Modules →</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ================= STAT CARD ================= */
const StatCard = ({ title, value, icon, desc, highlight }) => {
  return (
    <div className={`p-6 rounded-[1.8rem] border transition-all duration-300 ${
      highlight 
      ? "bg-indigo-600 border-indigo-400 text-white shadow-xl shadow-indigo-900/40 scale-105" 
      : "bg-[#0f172a] border-slate-800 hover:border-slate-600 hover:scale-105"
    }`}>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${
        highlight ? "bg-white/20 text-white" : "bg-indigo-500/10 text-indigo-400"
      }`}>
        {icon}
      </div>
      <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${highlight ? "text-indigo-100" : "text-slate-500"}`}>
        {title}
      </p>
      <h3 className="text-3xl font-black mb-1">
        {value}
      </h3>
      <p className={`text-[10px] ${highlight ? "text-indigo-200" : "text-slate-500"}`}>
        {desc}
      </p>
    </div>
  );
};

export default EmployeeDashboard;