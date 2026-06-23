import React, { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const InterviewReportPage = () => {

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  /* ================= FETCH LAST RESULT ================= */

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const res = await api.get("/api/interview/my-last");
        setResult(res.data);
      } catch (err) {
        console.error(err);
        toast.error("Failed to load interview report");
      } finally {
        setLoading(false);
      }
    };

    fetchResult();
  }, []);

  /* ================= HELPERS ================= */

  const formatDate = (date) =>
    new Date(date).toLocaleString();

  const getBadgeColor = (status) => {
    if (status === "Excellent")
      return "bg-green-500/20 text-green-400 border-green-500";
    if (status === "Good")
      return "bg-blue-500/20 text-blue-400 border-blue-500";
    if (status === "Average")
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500";

    return "bg-red-500/20 text-red-400 border-red-500";
  };

  const getScoreColor = (score) => {
    if (score >= 85) return "text-green-400";
    if (score >= 65) return "text-blue-400";
    if (score >= 40) return "text-yellow-400";
    return "text-red-400";
  };

  /* ================= LOADING ================= */

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[#0b1220] flex items-center justify-center text-gray-400">
        Loading interview report...
      </div>
    );
  }

  if (!result) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-[#0b1220] flex flex-col items-center justify-center text-gray-400">
        <p className="text-xl mb-6">
          No interview data found
        </p>

        <button
          onClick={() => navigate("/employee/mock-interview")}
          className="bg-cyan-500 hover:bg-cyan-600 px-6 py-2 rounded-xl text-black"
        >
          Start Interview
        </button>
      </div>
    );
  }

  /* ================= UI ================= */

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#0b1220] text-white p-8">

      <div className="max-w-4xl mx-auto bg-[#111827] border border-[#1f2937] rounded-3xl p-10 shadow-2xl">

        {/* HEADER */}
        <div className="text-center mb-10">

          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            Interview Performance Report
          </h1>

          <p className="text-gray-400 mt-3">
            {formatDate(result.createdAt)}
          </p>

          <div className="flex justify-center gap-4 mt-6 text-sm">

            <span className="bg-[#0f172a] px-4 py-2 rounded-full border border-[#1f2937]">
              Type: {result.type?.toUpperCase()}
            </span>

            <span className="bg-[#0f172a] px-4 py-2 rounded-full border border-[#1f2937]">
              Role: {result.role?.toUpperCase()}
            </span>

            <span className="bg-[#0f172a] px-4 py-2 rounded-full border border-[#1f2937]">
              Experience: {result.experience?.toUpperCase()}
            </span>

          </div>

        </div>

        {/* SCORE */}
        <div className="text-center mb-12">

          <p className={`text-6xl font-bold ${getScoreColor(result.score)}`}>
            {result.score}%
          </p>

          <div className="w-full h-3 bg-[#1f2937] rounded-full mt-4 overflow-hidden">
            <div
              style={{ width: `${result.score}%` }}
              className="h-3 bg-gradient-to-r from-cyan-400 to-purple-500 transition-all"
            />
          </div>

          <span
            className={`inline-block mt-6 px-6 py-2 border rounded-full font-semibold text-sm ${getBadgeColor(result.status)}`}
          >
            {result.status}
          </span>

        </div>

        {/* FEEDBACK */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">

          <div className="bg-[#0f172a] p-6 rounded-2xl border border-green-500/30">
            <h3 className="text-green-400 font-semibold mb-3">
              💪 Strengths
            </h3>
            <p className="text-gray-300">
              {result.strengths}
            </p>
          </div>

          <div className="bg-[#0f172a] p-6 rounded-2xl border border-red-500/30">
            <h3 className="text-red-400 font-semibold mb-3">
              ⚠ Weaknesses
            </h3>
            <p className="text-gray-300">
              {result.weaknesses}
            </p>
          </div>

        </div>

        <div className="bg-[#0f172a] p-6 rounded-2xl border border-cyan-500/30 mb-10">
          <h3 className="text-cyan-400 font-semibold mb-3">
            🎯 Improvement Plan
          </h3>
          <p className="text-gray-300">
            {result.suggestion}
          </p>
        </div>

        {/* STATS */}
        <div className="grid grid-cols-3 text-center mb-10">

          <div>
            <p className="text-3xl font-bold text-white">
              {result.totalQuestions}
            </p>
            <p className="text-gray-400 text-sm">
              Total
            </p>
          </div>

          <div>
            <p className="text-3xl font-bold text-green-400">
              {result.answered}
            </p>
            <p className="text-gray-400 text-sm">
              Answered
            </p>
          </div>

          <div>
            <p className="text-3xl font-bold text-red-400">
              {result.skipped}
            </p>
            <p className="text-gray-400 text-sm">
              Skipped
            </p>
          </div>

        </div>

        {/* ACTIONS */}
        <div className="flex justify-center gap-6">

          <button
            onClick={() => navigate("/employee")}
            className="bg-cyan-500 hover:bg-cyan-600 px-6 py-2 rounded-xl text-black"
          >
            Dashboard
          </button>

          <button
            onClick={() => navigate("/employee/mock-interview")}
            className="bg-purple-500 hover:bg-purple-600 px-6 py-2 rounded-xl"
          >
            Try Again
          </button>

          <button
            onClick={() => navigate("/employee/interview-history")}
            className="bg-[#1f2937] hover:bg-[#243043] px-6 py-2 rounded-xl"
          >
            All Attempts
          </button>

        </div>

      </div>

    </div>
  );
};

export default InterviewReportPage;