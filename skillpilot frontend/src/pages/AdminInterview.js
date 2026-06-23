import React, { useEffect, useState } from "react";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { 
  Plus, 
  Trash2, 
  MessageSquare, 
  Briefcase, 
  UserCircle, 
  Filter,
  Search
} from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

const AdminInterview = () => {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [question, setQuestion] = useState("");
  const [type, setType] = useState("technical");
  const [role, setRole] = useState("frontend");
  const [experience, setExperience] = useState("fresher");
  const [loading, setLoading] = useState(false);
  
  // Filter State
  const [filterRole, setFilterRole] = useState("all");

  const fetchQuestions = async () => {
    try {
      const res = await api.get("/api/interview");
      setQuestions(res.data || []);
    } catch {
      toast.error("Failed to load questions");
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleAdd = async () => {
    if (!question.trim()) {
      toast.error("Please enter a question");
      return;
    }

    try {
      setLoading(true);
      await api.post("/api/interview/add", {
        question,
        type,
        role,
        experience,
      });

      toast.success("Question added successfully");
      setQuestion("");
      fetchQuestions();
    } catch {
      toast.error("Unauthorized: Only admins can add questions");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this question?")) return;

    try {
      await api.delete(`/api/interview/${id}`);
      toast.success("Question removed");
      fetchQuestions();
    } catch {
      toast.error("Delete failed");
    }
  };

  // Filter Logic
  const filteredQuestions = filterRole === "all" 
    ? questions 
    : questions.filter(q => q.role === filterRole);

  return (
    <div className="flex min-h-screen bg-[#0b1220] text-white">
      <ToastContainer autoClose={2500} theme="dark" />

      <main className="flex-1 p-8 max-w-6xl mx-auto space-y-8">
        <header className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Interview Question Manager
            </h1>
            <p className="text-gray-400 mt-1">Curate your platform's AI mock interview bank</p>
          </div>
        </header>

        {/* ADD FORM */}
        <div className="bg-[#111827] border border-gray-800 p-8 rounded-2xl shadow-xl">
          <div className="flex items-center gap-2 mb-6 text-cyan-400 font-semibold uppercase tracking-wider text-sm">
            <Plus size={18} /> Add New Question
          </div>

          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Type the interview question here..."
            className="bg-[#0f172a] border border-gray-700 p-4 rounded-xl w-full mb-6 focus:ring-2 focus:ring-cyan-500 outline-none transition-all resize-none text-lg"
            rows="3"
          />

          <div className="grid md:grid-cols-3 gap-6 mb-8">
            <SelectGroup label="Category" icon={<MessageSquare size={14}/>} value={type} onChange={setType}>
              <option value="technical">Technical</option>
              <option value="hr">HR / Behavioral</option>
              <option value="case">System Design</option>
              <option value="other">Rapid Fire</option>
            </SelectGroup>

            <SelectGroup label="Job Role" icon={<Briefcase size={14}/>} value={role} onChange={setRole}>
              <option value="frontend">Frontend</option>
              <option value="backend">Backend</option>
              <option value="fullstack">Devops</option>
              <option value="data">Mobile Developer</option>
              <option value="data-science">Data Science</option>
            </SelectGroup>

            <SelectGroup label="Difficulty" icon={<UserCircle size={14}/>} value={experience} onChange={setExperience}>
              <option value="fresher">Fresher</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid-Level</option>
              <option value="senior">Senior</option>
            </SelectGroup>
          </div>

          <button
            onClick={handleAdd}
            disabled={loading}
            className="w-full md:w-auto bg-gradient-to-r from-cyan-500 to-blue-600 px-10 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-cyan-500/20 transition-all disabled:opacity-50"
          >
            {loading ? "Processing..." : "Save Question"}
          </button>
        </div>

        {/* LIST SECTION */}
        <div className="bg-[#111827] border border-gray-800 p-8 rounded-2xl shadow-xl">
          <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
            <h2 className="font-bold text-xl flex items-center gap-3">
              <Filter className="text-gray-500" size={20} />
              Question Bank 
              <span className="text-gray-500 text-sm font-normal">({filteredQuestions.length} items)</span>
            </h2>

            <div className="flex items-center gap-3 bg-[#0f172a] p-1 rounded-lg border border-gray-700">
              {['all', 'frontend', 'backend', 'data-science', 'mobile', 'devops'].map((r) => (
                <button
                  key={r}
                  onClick={() => setFilterRole(r)}
                  className={`px-4 py-1.5 rounded-md text-xs font-bold uppercase transition-all ${
                    filterRole === r ? 'bg-cyan-500 text-white' : 'text-gray-500 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredQuestions.length > 0 ? (
              filteredQuestions.map((q, i) => (
                <div
                  key={q._id}
                  className="group bg-[#0f172a] p-5 rounded-xl border border-gray-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-gray-600 transition-all"
                >
                  <div className="flex-1">
                    <p className="text-gray-200 text-lg mb-3">
                      <span className="text-gray-600 mr-2 font-mono">{(i + 1).toString().padStart(2, '0')}</span> 
                      {q.question}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <Badge text={q.type} color={q.type === 'technical' ? 'blue' : 'purple'} />
                      <Badge text={q.role} color="gray" />
                      <Badge text={q.experience} color="emerald" />
                    </div>
                  </div>

                  <button
                    onClick={() => handleDelete(q._id)}
                    className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                    title="Delete Question"
                  >
                    <Trash2 size={20} />
                  </button>
                </div>
              ))
            ) : (
              <div className="text-center py-20 text-gray-600">
                <Search size={48} className="mx-auto mb-4 opacity-20" />
                <p>No questions found for this category.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

/* ================= HELPERS ================= */

const SelectGroup = ({ label, icon, value, onChange, children }) => (
  <div className="flex flex-col gap-2">
    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
      {icon} {label}
    </label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="bg-[#0f172a] border border-gray-700 p-3 rounded-xl text-white outline-none focus:border-cyan-500 transition-colors cursor-pointer"
    >
      {children}
    </select>
  </div>
);

const Badge = ({ text, color }) => {
  const colors = {
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20',
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    gray: 'bg-gray-500/10 text-gray-400 border-gray-500/20'
  };
  
  return (
    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase border ${colors[color] || colors.gray}`}>
      {text}
    </span>
  );
};

export default AdminInterview;