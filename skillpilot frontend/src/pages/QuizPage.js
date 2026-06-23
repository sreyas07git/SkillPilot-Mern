import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import { toast } from "react-toastify";

const TOTAL_TIME = 900; // 15 minutes (better industry standard)

const QuizPage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [attemptsLeft, setAttemptsLeft] = useState(null);
  const [maxAttempts, setMaxAttempts] = useState(3);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);
  const [submitted, setSubmitted] = useState(false);
  const [resultData, setResultData] = useState(null);

  const [lockedUntil, setLockedUntil] = useState(null);
  const [cooldownTimeLeft, setCooldownTimeLeft] = useState(null);

  const [loading, setLoading] = useState(true);

  /* ================= LOAD QUIZ ================= */

  const fetchQuiz = async () => {
    try {
      const res = await api.get(`/api/quiz/${courseId}`);

      if (res.data.locked) {
        setLockedUntil(res.data.lockedUntil);
        return;
      }

      setQuestions(res.data.questions || []);
      setAttemptsLeft(res.data.attemptsLeft);
      setMaxAttempts(res.data.maxAttempts || 3);
    } catch {
      toast.error("Failed to load quiz");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuiz();
  }, [courseId]);

  /* ================= TIMER ================= */

  useEffect(() => {
    if (submitted || lockedUntil) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [submitted, lockedUntil]);

  /* ================= COOLDOWN TIMER ================= */

  useEffect(() => {
    if (!lockedUntil) return;

    const interval = setInterval(() => {
      const diff = new Date(lockedUntil) - new Date();

      if (diff <= 0) {
        setLockedUntil(null);
        fetchQuiz(); // reload without refresh
        clearInterval(interval);
      } else {
        setCooldownTimeLeft(Math.floor(diff / 1000));
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lockedUntil]);

  /* ================= SELECT ================= */

  const handleSelect = (qIndex, optIndex) => {
    if (submitted) return;

    setAnswers(prev => ({
      ...prev,
      [qIndex]: optIndex,
    }));
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async (auto = false) => {
    if (!auto) {
      const unanswered = questions.length - Object.keys(answers).length;

      if (unanswered > 0) {
        const confirm = window.confirm(
          `You have ${unanswered} unanswered questions. Submit anyway?`
        );
        if (!confirm) return;
      }
    }

    try {
      const answerArray = questions.map((_, i) =>
        answers[i] !== undefined ? answers[i] : null
      );

      const res = await api.post("/api/quiz/submit", {
        courseId,
        answers: answerArray,
      });

      if (res.data.locked) {
        setLockedUntil(res.data.lockedUntil);
        return;
      }

      setResultData(res.data);
      setAttemptsLeft(res.data.attemptsLeft);
      setSubmitted(true);

    } catch (err) {
      toast.error("Submission failed");
    }
  };

  /* ================= LOCK SCREEN ================= */

  if (lockedUntil) {
    const hours = Math.floor((cooldownTimeLeft || 0) / 3600);
    const minutes = Math.floor(((cooldownTimeLeft || 0) % 3600) / 60);

    return (
      <div className="min-h-screen bg-[#0b1220] text-white flex items-center justify-center">
        <div className="bg-[#111827] p-10 rounded-2xl text-center">
          <h2 className="text-2xl font-bold text-red-500 mb-4">
            🚫 Quiz Locked
          </h2>
          <p className="text-gray-400 mb-4">
            Attempts exhausted.
          </p>
          <p className="text-cyan-400 font-semibold">
            Retry in {hours}h {minutes}m
          </p>
          <button
            onClick={() => navigate("/employee")}
            className="mt-6 px-6 py-2 bg-gray-700 rounded"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (loading) return <p className="text-center mt-10">Loading...</p>;
  if (!questions.length) return <p className="text-center mt-10">No quiz available</p>;

  const answeredCount = Object.keys(answers).length;
  const progressPercent = (answeredCount / questions.length) * 100;
  const timeTaken = TOTAL_TIME - timeLeft;
  const currentQ = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-[#0b1220] text-white p-8">

      {/* HEADER */}
      <div className="bg-[#111827] p-5 rounded-2xl mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-semibold">
            Course Certification Quiz
          </h1>
          <p className="text-sm text-gray-400">
            Attempts Left: {attemptsLeft} / {maxAttempts}
          </p>
        </div>

        {!submitted && (
          <span className="bg-red-600 px-4 py-1 rounded-full font-semibold">
            ⏳ {Math.floor(timeLeft / 60)}:
            {String(timeLeft % 60).padStart(2, "0")}
          </span>
        )}
      </div>

      {/* PROGRESS */}
      <div className="w-full h-3 bg-[#1f2937] rounded-full mb-8">
        <div
          style={{ width: `${progressPercent}%` }}
          className="h-3 bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
        />
      </div>

      <div className="flex gap-8">

        {/* QUESTION NAV */}
        <div className="w-40 bg-[#111827] p-4 rounded-xl space-y-2">
          {questions.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentQuestion(index)}
              className={`w-full py-2 rounded text-sm ${
                currentQuestion === index
                  ? "bg-cyan-500 text-black"
                  : answers[index] !== undefined
                  ? "bg-green-600"
                  : "bg-[#1f2937]"
              }`}
            >
              Q{index + 1}
            </button>
          ))}
        </div>

        {/* QUESTION */}
        <div className="flex-1 bg-[#111827] p-8 rounded-2xl">

          <h2 className="text-xl font-semibold mb-6">
            {currentQuestion + 1}. {currentQ.questionText}
          </h2>

          {currentQ.options.map((opt, i) => {
            const isSelected = answers[currentQuestion] === i;
            const isCorrect = submitted && i === currentQ.correctAnswer;
            const isWrong = submitted && isSelected && !isCorrect;

            return (
              <div
                key={i}
                onClick={() => handleSelect(currentQuestion, i)}
                className={`p-3 mb-3 rounded-lg cursor-pointer ${
                  isCorrect
                    ? "bg-green-600"
                    : isWrong
                    ? "bg-red-600"
                    : isSelected
                    ? "bg-cyan-600"
                    : "bg-[#0f172a] hover:bg-[#1a2235]"
                }`}
              >
                {opt}
              </div>
            );
          })}

          {!submitted && (
            <div className="flex justify-between mt-8">
              <button
                disabled={currentQuestion === 0}
                onClick={() => setCurrentQuestion(q => q - 1)}
                className="px-5 py-2 bg-gray-600 rounded disabled:opacity-50"
              >
                Previous
              </button>

              {currentQuestion < questions.length - 1 ? (
                <button
                  onClick={() => setCurrentQuestion(q => q + 1)}
                  className="px-5 py-2 bg-cyan-500 text-black rounded"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={() => handleSubmit(false)}
                  className="px-6 py-2 bg-green-600 rounded"
                >
                  Submit Quiz
                </button>
              )}
            </div>
          )}

          {submitted && resultData && (
            <div className="mt-10 bg-[#0f172a] p-6 rounded-xl text-center">
              <h3 className="text-2xl font-bold mb-3">
                {resultData.passed
                  ? "🎉 Certification Passed!"
                  : "❌ Certification Failed"}
              </h3>

              <p>Score: {resultData.score}/{resultData.total}</p>
              <p>Accuracy: {resultData.percentage}%</p>
              <p>Time Taken: {Math.floor(timeTaken/60)}m {timeTaken%60}s</p>

              <button
                onClick={() => navigate(`/course/${courseId}`)}
                className="mt-6 px-6 py-2 bg-cyan-500 text-black rounded"
              >
                Return to Course
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default QuizPage;