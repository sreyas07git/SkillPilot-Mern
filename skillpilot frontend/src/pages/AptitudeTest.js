import React, { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const TOTAL_TIME = 900; // 15 minutes

const AptitudeTest = () => {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [marked, setMarked] = useState([]);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);

  const [loading, setLoading] = useState(true);
  const [started, setStarted] = useState(false);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  /* ================= FETCH ================= */

  useEffect(() => {
    const fetch = async () => {
      try {
        const res = await api.get("/api/aptitude");
        setQuestions(res.data);
        setAnswers(new Array(res.data.length).fill(null));
        setMarked(new Array(res.data.length).fill(false));
      } catch {
        toast.error("Failed to load questions");
      } finally {
        setLoading(false);
      }
    };

    fetch();
  }, []);

  /* ================= TIMER ================= */

  useEffect(() => {
    if (!started) return;

    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, started]);

  const formatTime = () => {
    const min = Math.floor(timeLeft / 60);
    const sec = timeLeft % 60;
    return `${min}:${sec < 10 ? "0" : ""}${sec}`;
  };

  const getTimerColor = () => {
    if (timeLeft <= 60) return "bg-red-600";
    if (timeLeft <= 300) return "bg-orange-500";
    return "bg-green-600";
  };

  /* ================= SELECT ================= */

  const selectOption = (optIndex) => {
    const updated = [...answers];
    updated[currentQuestion] = optIndex;
    setAnswers(updated);
  };

  const toggleMark = () => {
    const updated = [...marked];
    updated[currentQuestion] = !updated[currentQuestion];
    setMarked(updated);
  };

  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    try {
      const formatted = questions
        .map((q, i) =>
          answers[i] !== null
            ? { questionId: q._id, selected: answers[i] }
            : null
        )
        .filter(Boolean);

      const res = await api.post("/api/aptitude/submit", {
        answers: formatted,
      });

      navigate("/employee/aptitude-result", {
        state: res.data.result,
      });

    } catch {
      toast.error("Submit failed");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b1220] text-white">
        Loading...
      </div>
    );
  }

  /* ================= INSTRUCTIONS SCREEN ================= */

  if (!started) {
    return (
      <div className="min-h-screen bg-[#0b1220] text-white flex items-center justify-center">
        <div className="bg-[#111827] p-10 rounded-2xl max-w-xl w-full">
          <h2 className="text-2xl font-bold mb-6 text-cyan-400">
            📋 Test Instructions
          </h2>

          <ul className="text-gray-300 space-y-3 mb-8">
            <li>• Total Questions: {questions.length}</li>
            <li>• Total Time: 15 Minutes</li>
            <li>• No negative marking</li>
            <li>• Do not refresh page</li>
            <li>• Timer will auto-submit when time ends</li>
          </ul>

          <button
            onClick={() => setStarted(true)}
            className="w-full py-3 bg-cyan-500 text-black rounded-xl font-semibold"
          >
            Start Test
          </button>
        </div>
      </div>
    );
  }

  const answered = answers.filter(a => a !== null).length;
  const unanswered = questions.length - answered;
  const reviewCount = marked.filter(m => m).length;

  const currentQ = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-[#0b1220] text-white p-8">

      {/* HEADER */}
      <div className="bg-[#111827] p-4 rounded-xl mb-6 flex justify-between">
        <div>
          <h1 className="font-semibold">
            Aptitude Assessment
          </h1>
          <p className="text-sm text-gray-400">
            Question {currentQuestion + 1} of {questions.length}
          </p>
        </div>

        <div className={`${getTimerColor()} px-4 py-1 rounded-full`}>
          ⏳ {formatTime()}
        </div>
      </div>

      <div className="flex gap-8">

        {/* QUESTION PALETTE */}
        <div className="w-48 bg-[#111827] p-4 rounded-xl space-y-2">

          <div className="text-xs text-gray-400 mb-3">
            Legend:
            <div>🟢 Answered</div>
            <div>🟡 Marked</div>
            <div>⚪ Not Answered</div>
          </div>

          {questions.map((_, i) => {
            let color = "bg-[#1f2937]";

            if (answers[i] !== null) color = "bg-green-600";
            if (marked[i]) color = "bg-yellow-500";

            if (i === currentQuestion) color = "bg-cyan-500 text-black";

            return (
              <button
                key={i}
                onClick={() => setCurrentQuestion(i)}
                className={`w-full py-2 rounded text-sm ${color}`}
              >
                Q{i + 1}
              </button>
            );
          })}
        </div>

        {/* QUESTION PANEL */}
        <div className="flex-1 bg-[#111827] p-8 rounded-2xl">

          <h2 className="text-lg font-semibold mb-6">
            {currentQuestion + 1}. {currentQ.question}
          </h2>

          {currentQ.options.map((opt, i) => (
            <div
              key={i}
              onClick={() => selectOption(i)}
              className={`p-3 mb-3 rounded cursor-pointer ${
                answers[currentQuestion] === i
                  ? "bg-cyan-600"
                  : "bg-[#0f172a] hover:bg-[#1a2235]"
              }`}
            >
              {opt}
            </div>
          ))}

          {/* NAVIGATION */}
          <div className="flex justify-between mt-8">

            <button
              onClick={toggleMark}
              className="px-4 py-2 bg-yellow-500 text-black rounded"
            >
              Mark for Review
            </button>

            <div className="flex gap-4">

              <button
                disabled={currentQuestion === 0}
                onClick={() =>
                  setCurrentQuestion(prev => prev - 1)
                }
                className="px-4 py-2 bg-gray-600 rounded"
              >
                Previous
              </button>

              {currentQuestion < questions.length - 1 ? (
                <button
                  onClick={() =>
                    setCurrentQuestion(prev => prev + 1)
                  }
                  className="px-4 py-2 bg-cyan-500 text-black rounded"
                >
                  Next
                </button>
              ) : (
                <button
                  onClick={() => setShowSubmitModal(true)}
                  className="px-6 py-2 bg-green-600 rounded"
                >
                  Submit
                </button>
              )}

            </div>
          </div>
        </div>
      </div>

      {/* SUBMIT MODAL */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center">
          <div className="bg-[#111827] p-8 rounded-2xl w-96">
            <h3 className="text-lg font-semibold mb-4">
              Confirm Submission
            </h3>

            <p>Answered: {answered}</p>
            <p>Unanswered: {unanswered}</p>
            <p>Marked for Review: {reviewCount}</p>

            <div className="flex justify-between mt-6">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 bg-gray-600 rounded"
              >
                Cancel
              </button>

              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-green-600 rounded"
              >
                Final Submit
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default AptitudeTest;