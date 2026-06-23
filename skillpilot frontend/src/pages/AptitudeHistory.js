import React, { useEffect, useState } from "react";
import api from "../api";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const AptitudeHistory = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  // ================= FETCH RESULTS =================
  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await api.get("/api/aptitude/my-results");
        setResults(res.data);
      } catch (err) {
        console.error(err);
        alert("Failed to load aptitude history");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  if (loading) {
    return <p className="text-center mt-10">Loading...</p>;
  }

  /* ================= STATS ================= */

  const attempts = results.length;

  const bestScore = attempts
    ? Math.max(...results.map((r) => r.score))
    : 0;

  const avgScore = attempts
    ? Math.round(
        results.reduce((a, b) => a + b.score, 0) / attempts
      )
    : 0;

  /* ================= GRAPH DATA ================= */

  const chartData = results.map((r, index) => ({
    name: `Test ${index + 1}`,
    score: r.score,
  }));

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-2xl font-bold text-indigo-700 mb-6">
        🧠 Aptitude History
      </h1>

      {/* ================= SUMMARY CARDS ================= */}

      <div className="grid md:grid-cols-3 gap-4 mb-8">

        <div className="bg-white p-4 rounded shadow text-center">
          <h3 className="text-gray-500">Attempts</h3>
          <p className="text-3xl font-bold text-blue-600">
            {attempts}
          </p>
        </div>

        <div className="bg-white p-4 rounded shadow text-center">
          <h3 className="text-gray-500">Best Score</h3>
          <p className="text-3xl font-bold text-green-600">
            {bestScore}%
          </p>
        </div>

        <div className="bg-white p-4 rounded shadow text-center">
          <h3 className="text-gray-500">Average</h3>
          <p className="text-3xl font-bold text-purple-600">
            {avgScore}%
          </p>
        </div>

      </div>

      {/* ================= PERFORMANCE GRAPH ================= */}

      {results.length > 1 && (

        <div className="bg-white p-6 rounded shadow mb-8">

          <h2 className="font-semibold mb-4">
            📈 Performance Trend
          </h2>

          <ResponsiveContainer width="100%" height={250}>

            <LineChart data={chartData}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="name" />

              <YAxis domain={[0, 100]} />

              <Tooltip />

              <Line
                type="monotone"
                dataKey="score"
                stroke="#6366F1"
                strokeWidth={3}
              />

            </LineChart>

          </ResponsiveContainer>

        </div>

      )}

      {/* ================= TABLE ================= */}

      {results.length === 0 ? (

        <p>No test attempts yet.</p>

      ) : (

        <div className="overflow-x-auto bg-white rounded shadow">

          <table className="w-full border">

            <thead className="bg-indigo-100">
              <tr>
                <th className="border p-2">Date</th>
                <th className="border p-2">Total</th>
                <th className="border p-2">Correct</th>
                <th className="border p-2">Score</th>
              </tr>
            </thead>

            <tbody>

              {results.map((r) => (

                <tr key={r._id} className="text-center">

                  <td className="border p-2">
                    {new Date(r.createdAt).toLocaleDateString()}
                  </td>

                  <td className="border p-2">
                    {r.totalQuestions || r.total}
                  </td>

                  <td className="border p-2 text-green-600 font-semibold">
                    {r.correct}
                  </td>

                  <td
                    className={`border p-2 font-bold ${
                      r.score >= 70
                        ? "text-green-600"
                        : r.score >= 40
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}
                  >
                    {r.score}%
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>
  );
};

export default AptitudeHistory;