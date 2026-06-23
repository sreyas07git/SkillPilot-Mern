import React, { useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import { 
  ArrowLeft, Sparkles, Layout, Layers, 
  Terminal, Globe, Rocket, Eye 
} from "lucide-react";

const AdminCreateCourse = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    level: "beginner",
    category: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      return toast.warning("Architectural Note: Title and Description are required.");
    }

    try {
      setLoading(true);
      await api.post("/api/courses", {
        ...formData,
        skills: [],
        lessons: []
      });

      toast.success("Course deployed to database");
      setTimeout(() => navigate("/admin"), 1000);
    } catch (err) {
      toast.error("Deployment failed: Check server connection");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060b13] text-slate-200 p-6 md:p-12">
      <ToastContainer theme="dark" />
      
      <div className="max-w-6xl mx-auto">
        {/* TOP NAVIGATION */}
        <button 
          onClick={() => navigate("/admin")}
          className="group flex items-center gap-2 text-slate-500 hover:text-cyan-400 transition-all text-sm font-bold mb-10"
        >
          <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> 
          Back to Command Center
        </button>

        <div className="grid lg:grid-cols-2 gap-16 items-start">
          
          {/* LEFT: FORM SECTION */}
          <section className="space-y-8">
            <header>
              <h1 className="text-4xl font-black text-white tracking-tight flex items-center gap-4">
                <div className="p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/20">
                  <Layout className="text-cyan-400" size={28} />
                </div>
                Create Course
              </h1>
              <p className="text-slate-500 mt-4 text-lg">Define the metadata for your next educational experience.</p>
            </header>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="group">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 mb-2 block">Course Designation (Title)</label>
                <input
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g., Fullstack Systems Design"
                  className="w-full bg-[#0f172a]/40 border border-slate-800 px-6 py-4 rounded-2xl focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 mb-2 block">Skill Level</label>
                  <div className="relative">
                    <Layers className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                    <select
                      value={formData.level}
                      onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                      className="w-full bg-[#0f172a]/40 border border-slate-800 pl-12 pr-6 py-4 rounded-2xl focus:border-cyan-500 outline-none appearance-none cursor-pointer font-medium"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 mb-2 block">Category</label>
                  <div className="relative">
                    <Terminal className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600" size={16} />
                    <input
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      placeholder="e.g., Engineering"
                      className="w-full bg-[#0f172a]/40 border border-slate-800 pl-12 pr-6 py-4 rounded-2xl focus:border-cyan-500 outline-none transition-all placeholder:text-slate-700 font-medium"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1 mb-2 block">Syllabus Overview (Description)</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the learning path objectives..."
                  rows="5"
                  className="w-full bg-[#0f172a]/40 border border-slate-800 px-6 py-4 rounded-2xl focus:border-cyan-500 outline-none transition-all resize-none placeholder:text-slate-700 font-medium"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="group w-full bg-white text-black hover:bg-cyan-400 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-3 shadow-2xl shadow-cyan-500/10 active:scale-95"
              >
                {loading ? "Initializing..." : (
                  <>
                    <Rocket size={18} />
                    Initialize Course
                  </>
                )}
              </button>
            </form>
          </section>

          {/* RIGHT: LIVE PREVIEW SECTION */}
          <section className="hidden lg:block sticky top-12">
            <div className="flex items-center gap-2 mb-6 text-slate-500 font-bold text-xs uppercase tracking-widest">
              <Eye size={16} /> Live Course Preview
            </div>

            <div className="bg-[#0f172a]/20 border border-slate-800/60 rounded-[3rem] p-10 backdrop-blur-sm relative overflow-hidden group">
              {/* ACCENT LIGHTS */}
              <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-[100px]"></div>
              
              <div className="relative z-10 space-y-6">
                <div className="flex justify-between items-start">
                  <span className="bg-cyan-500 text-black text-[10px] font-black px-3 py-1 rounded-lg uppercase tracking-widest">
                    {formData.level}
                  </span>
                  <Globe className="text-slate-800" size={32} />
                </div>

                <div className="space-y-3">
                  <h2 className="text-3xl font-black text-white leading-tight min-h-[72px]">
                    {formData.title || "Untitled Course"}
                  </h2>
                  <p className="text-slate-500 text-sm line-clamp-4 min-h-[80px]">
                    {formData.description || "Enter a description on the left to see how it looks here. This text will be visible to your students on the discovery page."}
                  </p>
                </div>

                <div className="pt-6 border-t border-slate-800/50 flex items-center justify-between">
                  <div className="flex flex-col">
                    <span className="text-slate-600 text-[10px] font-bold uppercase">Field</span>
                    <span className="text-white font-mono">{formData.category || "TBD"}</span>
                  </div>
                  <div className="w-12 h-12 bg-white/5 rounded-2xl flex items-center justify-center text-slate-500 group-hover:text-cyan-400 transition-colors border border-white/5">
                    <Sparkles size={20} />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 p-6 bg-cyan-500/5 border border-cyan-500/10 rounded-3xl">
              <p className="text-xs text-cyan-500/70 font-medium leading-relaxed italic text-center">
                "Design is not just what it looks like and feels like. Design is how it works."
              </p>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
};

export default AdminCreateCourse;