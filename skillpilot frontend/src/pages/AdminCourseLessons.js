import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import { 
  ArrowLeft, Plus, Video, FileText, Trash2, 
  GripVertical, Play, ExternalLink, Sparkles,
  CheckCircle2, Clock, MonitorPlay
} from "lucide-react";

const AdminCourseLessons = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [title, setTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [notesUrl, setNotesUrl] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchCourse = async () => {
    try {
      const res = await api.get(`/api/courses/${id}`);
      setCourse(res.data);
    } catch {
      toast.error("Protocol Error: Could not retrieve course data");
    }
  };

  useEffect(() => { fetchCourse(); }, [id]);

  const addLesson = async () => {
    if (!title || !videoUrl) return toast.warning("Required fields missing: Title & Video URL");
    try {
      setLoading(true);
      await api.put(`/api/courses/${id}/add-lesson`, { title, videoUrl, notesUrl });
      toast.success("Module Integrated Successfully");
      setTitle(""); setVideoUrl(""); setNotesUrl("");
      fetchCourse();
    } catch {
      toast.error("Transmission Failed");
    } finally {
      setLoading(false);
    }
  };

  if (!course) return (
    <div className="min-h-screen bg-[#060b13] flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
        <p className="text-cyan-500 font-mono text-xs tracking-widest uppercase">Initializing Interface...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#060b13] text-slate-200 selection:bg-cyan-500/30">
      <ToastContainer theme="dark" />
      
      {/* PRE-HEADER NAV */}
      <div className="max-w-[1400px] mx-auto pt-8 px-6">
        <button 
          onClick={() => navigate("/admin")}
          className="group flex items-center gap-2 text-slate-500 hover:text-cyan-400 transition-all text-sm font-medium"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> 
          Return to Command Center
        </button>
      </div>

      <main className="max-w-[1400px] mx-auto p-6 grid lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: COURSE IDENTITY */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-gradient-to-br from-[#111827] to-[#0b1220] border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
                <MonitorPlay size={120} />
            </div>
            
            <div className="relative z-10">
              <span className="bg-cyan-500/10 text-cyan-400 text-[10px] font-black uppercase tracking-[0.2em] px-3 py-1 rounded-full border border-cyan-500/20">
                Course Architect
              </span>
              <h1 className="text-3xl font-black mt-4 leading-tight text-white">{course.title}</h1>
              <p className="text-slate-500 mt-4 text-sm leading-relaxed">{course.description || "No description provided for this curriculum."}</p>
              
              <div className="mt-8 pt-8 border-t border-slate-800 grid grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <span className="text-slate-600 text-[10px] font-bold uppercase tracking-tighter">Modules</span>
                  <span className="text-2xl font-mono text-white tracking-tighter">{course.lessons.length}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-slate-600 text-[10px] font-bold uppercase tracking-tighter">Level</span>
                  <span className="text-2xl font-mono text-cyan-500 capitalize">{course.level}</span>
                </div>
              </div>
            </div>
          </div>

          {/* QUICK ACTION: NEW LESSON */}
          <div className="bg-[#0f172a]/40 backdrop-blur-md border border-slate-800/50 p-8 rounded-[2.5rem]">
            <h3 className="text-lg font-bold flex items-center gap-2 mb-6">
              <Sparkles size={18} className="text-cyan-400" /> Append Module
            </h3>
            
            <div className="space-y-5">
              <div className="group">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Lesson Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full bg-[#060b13] border border-slate-800 px-5 py-4 rounded-2xl focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all placeholder:text-slate-700"
                  placeholder="Module designation..."
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Video Stream URL</label>
                <input
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  className="w-full bg-[#060b13] border border-slate-800 px-5 py-4 rounded-2xl focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700"
                  placeholder="https://content.skillpilot.io/..."
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1 mb-2 block">Resource Assets (URL)</label>
                <input
                  value={notesUrl}
                  onChange={(e) => setNotesUrl(e.target.value)}
                  className="w-full bg-[#060b13] border border-slate-800 px-5 py-4 rounded-2xl focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700"
                  placeholder="Documentation or PDF link..."
                />
              </div>

              <button
                onClick={addLesson}
                disabled={loading}
                className="w-full mt-4 bg-white text-black hover:bg-cyan-400 transition-all py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-cyan-500/10 active:scale-[0.98] disabled:opacity-50"
              >
                {loading ? "Processing..." : "Commit to Curriculum"}
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: LESSON FEED */}
        <div className="lg:col-span-8">
          <div className="bg-[#0f172a]/20 border border-slate-800/60 rounded-[2.5rem] overflow-hidden">
            <div className="p-8 border-b border-slate-800/60 flex justify-between items-center bg-[#0f172a]/40">
              <h2 className="text-xl font-black tracking-tight flex items-center gap-3">
                <MonitorPlay className="text-cyan-500" size={24} /> 
                Curriculum Stack
              </h2>
              <div className="flex items-center gap-2 text-xs text-slate-500 bg-black/40 px-3 py-1.5 rounded-full border border-slate-800">
                <Clock size={14} /> Global Access Status: <span className="text-emerald-500 font-bold">Live</span>
              </div>
            </div>

            <div className="p-4 space-y-3">
              {course.lessons.length === 0 ? (
                <div className="py-20 text-center space-y-4">
                    <div className="w-16 h-16 bg-slate-900 rounded-full flex items-center justify-center mx-auto text-slate-700">
                        <Plus size={32} />
                    </div>
                    <p className="text-slate-600 font-medium">Curriculum is currently empty. Initialize first module.</p>
                </div>
              ) : (
                course.lessons.map((lesson, index) => (
                  <div 
                    key={index} 
                    className="group bg-[#060b13] border border-slate-800/40 hover:border-cyan-500/40 p-5 rounded-3xl flex items-center gap-6 transition-all hover:shadow-[0_0_30px_-10px_rgba(6,182,212,0.15)]"
                  >
                    <div className="flex items-center gap-4">
                        <GripVertical size={20} className="text-slate-800 group-hover:text-slate-600 cursor-grab active:cursor-grabbing" />
                        <div className="w-12 h-12 bg-slate-900 border border-slate-800 rounded-2xl flex items-center justify-center text-cyan-500 font-mono text-lg font-black group-hover:bg-cyan-500 group-hover:text-black transition-all">
                            {index + 1}
                        </div>
                    </div>

                    <div className="flex-1">
                      <h4 className="text-white font-bold text-lg leading-none flex items-center gap-2">
                        {lesson.title}
                        {index === 0 && <span className="text-[8px] bg-cyan-500 text-black px-1.5 py-0.5 rounded font-black tracking-tighter uppercase">Intro</span>}
                      </h4>
                      <div className="flex items-center gap-4 mt-3">
                        <a href={lesson.videoUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors">
                          <Play size={12} fill="currentColor" /> Stream
                        </a>
                        {lesson.notesUrl && (
                          <a href={lesson.notesUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1.5 text-[10px] font-black text-slate-500 hover:text-white uppercase tracking-widest transition-colors">
                            <FileText size={12} /> Resources
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button className="p-3 bg-slate-900 text-slate-500 hover:text-white rounded-xl transition-all border border-slate-800">
                        <ExternalLink size={18} />
                      </button>
                      <button className="p-3 bg-red-500/5 text-red-500/40 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all border border-transparent hover:border-red-500/20">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {course.lessons.length > 0 && (
                <div className="p-8 bg-slate-900/20 text-center border-t border-slate-800/60">
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em] flex items-center justify-center gap-2">
                        <CheckCircle2 size={14} className="text-emerald-500" /> Syllabus Integrity Verified
                    </p>
                </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminCourseLessons;