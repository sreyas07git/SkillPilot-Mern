import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import { toast } from "react-toastify";

const CourseQuizPage = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);

  /* ================= FETCH QUIZ ================= */

  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const res = await api.get(`/api/quiz/${id}`);
        setQuiz(res.data);
      } catch {
        toast.error("Quiz not available");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id]);

  /* ================= HANDLE CHANGE ================= */

  const handleChange = (qIndex, optionIndex) => {
    setAnswers(prev => ({
      ...prev,
      [qIndex]: optionIndex
    }));
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {

    const totalQuestions = quiz.questions.length;
    const answeredCount = Object.keys(answers).length;

    if (answeredCount < totalQuestions) {
      toast.warning("Please answer all questions before submitting.");
      return;
    }

    try {

      const res = await api.post("/api/quiz/submit", {
        courseId: id,
        answers,
      });

      if (res.data.passed) {
        toast.success("🎉 Quiz Passed! Certificate Unlocked.");
        navigate("/employee");
      } else {
        toast.error("❌ You did not pass. Try again.");
      }

    } catch {
      toast.error("Submission failed");
    }
  };

  /* ================= LOADING ================= */

  if (loading)
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[#0b1220] flex items-center justify-center text-gray-400">
        Loading Quiz...
      </div>
    );

  if (!quiz) return null;

  const total = quiz.questions.length;
  const answered = Object.keys(answers).length;
  const progress = (answered / total) * 100;

  /* ================= UI ================= */

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0b1220] text-white p-8">

      <div className="max-w-4xl mx-auto">

        {/* HEADER */}
        <div className="mb-10 text-center">

          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            Course Assessment
          </h1>

          <p className="text-gray-400 mt-2">
            Complete the quiz to unlock your certificate
          </p>

        </div>

        {/* PROGRESS BAR */}
        <div className="mb-8">

          <div className="flex justify-between text-sm text-gray-400 mb-2">
            <span>{answered} / {total} Answered</span>
            <span>{Math.round(progress)}%</span>
          </div>

          <div className="h-3 bg-[#1f2937] rounded-full overflow-hidden">
            <div
              style={{ width: `${progress}%` }}
              className="h-3 bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
            />
          </div>

        </div>

        {/* QUESTIONS */}
        <div className="space-y-6">

          {quiz.questions.map((q, qIndex) => (

            <div
              key={qIndex}
              className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6 shadow-lg"
            >

              <h3 className="font-semibold mb-4 text-lg">
                {qIndex + 1}.{q.questionText}
              </h3>

              <div className="space-y-3">

                {q.options.map((opt, oIndex) => {

                  const selected = answers[qIndex] === oIndex;

                  return (
                    <label
                      key={oIndex}
                      className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition
                      ${
                        selected
                          ? "bg-cyan-500/20 border border-cyan-400"
                          : "bg-[#0f172a] hover:bg-[#1f2937]"
                      }`}
                    >

                      <input
                        type="radio"
                        name={`q-${qIndex}`}
                        checked={selected}
                        onChange={() => handleChange(qIndex, oIndex)}
                        className="hidden"
                      />

                      <div
                        className={`w-4 h-4 rounded-full border
                        ${
                          selected
                            ? "bg-cyan-400 border-cyan-400"
                            : "border-gray-500"
                        }`}
                      />

                      <span>{opt}</span>

                    </label>
                  );
                })}

              </div>

            </div>

          ))}

        </div>

        {/* SUBMIT BUTTON */}
        <div className="mt-10 text-center">

          <button
            onClick={handleSubmit}
            disabled={answered < total}
            className="px-10 py-3 bg-gradient-to-r from-cyan-500 to-purple-500 text-black font-semibold rounded-xl shadow-lg disabled:opacity-40"
          >
            Submit Quiz →
          </button>

        </div>

      </div>

    </div>
  );
};

export default CourseQuizPage;