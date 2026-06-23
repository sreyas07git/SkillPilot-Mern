import React, { useEffect, useState } from "react";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { 
  PlusCircle, 
  Send, 
  Trash2, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle
} from "lucide-react";

const AdminQuizBuilder = () => {
  const navigate = useNavigate();

  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState("");
  const [passPercentage, setPassPercentage] = useState(60);
  const [maxAttempts, setMaxAttempts] = useState(3);
  const [questions, setQuestions] = useState([
    { questionText: "", options: ["", "", "", ""], correctAnswer: 0 },
  ]);

  useEffect(() => {
    api.get("/api/courses")
      .then(res => setCourses(res.data))
      .catch(() => toast.error("Failed to load courses"));
  }, []);

  const updateQuestionText = (index, value) => {
    const copy = [...questions];
    copy[index].questionText = value;
    setQuestions(copy);
  };

  const updateOption = (qIndex, optIndex, value) => {
    const copy = [...questions];
    copy[qIndex].options[optIndex] = value;
    setQuestions(copy);
  };

  const updateCorrect = (qIndex, optIndex) => {
    const copy = [...questions];
    copy[qIndex].correctAnswer = optIndex;
    setQuestions(copy);
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { questionText: "", options: ["", "", "", ""], correctAnswer: 0 },
    ]);
  };

  const removeQuestion = (index) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index));
    }
  };

  const handleSubmit = async () => {
    // Basic Validation
    if (!courseId) return toast.warning("Please select a course");
    if (questions.some(q => !q.questionText.trim())) return toast.warning("All questions must have text");

    try {
      await api.post("/api/quiz/create", {
        courseId,
        passPercentage,
        maxAttempts,
        questions,
      });

      toast.success("✅ Quiz created successfully!");
      setQuestions([{ questionText: "", options: ["", "", "", ""], correctAnswer: 0 }]);
      setCourseId("");
    } catch (err) {
      toast.error("Failed to create quiz");
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1220] text-white pb-20">
      <ToastContainer autoClose={2500} theme="dark" />

      <main className="max-w-5xl mx-auto p-8">
        {/* Header Section */}
        <div className="flex justify-between items-end mb-10">
          <div>
            <h1 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Quiz Builder
            </h1>
            <p className="text-gray-400 mt-2 flex items-center gap-2">
              <HelpCircle size={16} /> Design assessment modules for your learners
            </p>
          </div>
          <button
            onClick={handleSubmit}
            className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 px-8 py-3 rounded-xl font-bold shadow-lg shadow-emerald-900/20 transition-all transform hover:scale-105"
          >
            <Send size={18} /> Create Quiz
          </button>
        </div>

        <div className="space-y-8">
          {/* Configuration Card */}
          <section className="bg-[#111827] border border-gray-800 rounded-2xl p-8 shadow-xl">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2 text-gray-200">
              <CheckCircle2 className="text-cyan-400" size={20} /> General Configuration
            </h2>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="md:col-span-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Select Course</label>
                <select
                  className="w-full bg-[#0f172a] border border-gray-700 p-3 rounded-xl text-white focus:ring-2 focus:ring-cyan-500 outline-none transition"
                  value={courseId}
                  onChange={(e) => setCourseId(e.target.value)}
                >
                  <option value="">Choose course...</option>
                  {courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Passing Score (%)</label>
                <input
                  type="number"
                  value={passPercentage}
                  onChange={(e) => setPassPercentage(e.target.value)}
                  className="w-full bg-[#0f172a] border border-gray-700 p-3 rounded-xl outline-none focus:border-cyan-400"
                  placeholder="e.g. 60"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Allowed Attempts</label>
                <input
                  type="number"
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(e.target.value)}
                  className="w-full bg-[#0f172a] border border-gray-700 p-3 rounded-xl outline-none focus:border-cyan-400"
                  placeholder="e.g. 3"
                />
              </div>
            </div>
          </section>

          {/* Questions List */}
          <div className="space-y-6">
            {questions.map((q, qi) => (
              <div key={qi} className="group bg-[#111827] border border-gray-800 rounded-2xl p-8 hover:border-gray-700 transition-all shadow-lg relative">
                <div className="flex justify-between items-center mb-6">
                  <span className="bg-gray-800 text-cyan-400 text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest">
                    Question {qi + 1}
                  </span>
                  {questions.length > 1 && (
                    <button
                      onClick={() => removeQuestion(qi)}
                      className="text-gray-500 hover:text-red-400 transition-colors p-2 hover:bg-red-400/10 rounded-lg"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                </div>

                <textarea
                  rows="2"
                  className="w-full bg-[#0f172a] border border-gray-700 p-4 rounded-xl mb-6 text-lg placeholder-gray-600 focus:ring-2 focus:ring-cyan-500 outline-none resize-none"
                  placeholder="What is the main objective of this question?"
                  value={q.questionText}
                  onChange={(e) => updateQuestionText(qi, e.target.value)}
                />

                <div className="grid md:grid-cols-2 gap-4">
                  {q.options.map((opt, oi) => (
                    <div 
                      key={oi} 
                      className={`flex items-center gap-4 p-2 rounded-xl border transition-all ${
                        q.correctAnswer === oi ? 'border-emerald-500/50 bg-emerald-500/5' : 'border-gray-800 bg-[#0f172a]'
                      }`}
                    >
                      <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-gray-800 text-xs font-bold text-gray-400">
                        {String.fromCharCode(65 + oi)}
                      </div>
                      <input
                        className="flex-1 bg-transparent py-2 outline-none text-gray-200"
                        placeholder={`Option ${oi + 1}`}
                        value={opt}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                      />
                      <label className="relative flex items-center cursor-pointer">
                        <input
                          type="radio"
                          name={`correct-${qi}`}
                          checked={q.correctAnswer === oi}
                          onChange={() => updateCorrect(qi, oi)}
                          className="hidden"
                        />
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          q.correctAnswer === oi ? 'border-emerald-500 bg-emerald-500' : 'border-gray-600'
                        }`}>
                          {q.correctAnswer === oi && <CheckCircle2 size={14} className="text-[#0b1220]" />}
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Actions */}
          <div className="flex justify-center pt-4">
            <button
              onClick={addQuestion}
              className="flex items-center gap-3 bg-gray-800 hover:bg-gray-700 text-white px-10 py-4 rounded-2xl font-bold transition-all border border-gray-700"
            >
              <PlusCircle size={22} className="text-cyan-400" /> Add New Question
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AdminQuizBuilder;