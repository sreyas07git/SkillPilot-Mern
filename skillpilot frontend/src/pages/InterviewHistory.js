import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const InterviewHistory = () => {

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();


  /* ================= FETCH RESULTS ================= */

  useEffect(() => {

    const fetchResults = async () => {
      try {

        const res = await api.get("/api/interview/my-results");

        setResults(res.data);

      } catch (err) {
        console.error(err);
        toast.error("Failed to load interview history");

      } finally {
        setLoading(false);
      }
    };

    fetchResults();

  }, []);


  /* ================= HELPERS ================= */

  const formatDate = (date) => {
    return new Date(date).toLocaleString();
  };


  const getStatusColor = (status) => {

    if (status === "Excellent") return "bg-green-100 text-green-700";
    if (status === "Good") return "bg-blue-100 text-blue-700";

    return "bg-red-100 text-red-700";
  };


  const getLevelColor = (level) => {

    if (level === "easy") return "bg-green-50 text-green-700";
    if (level === "medium") return "bg-yellow-50 text-yellow-700";

    return "bg-red-50 text-red-700";
  };


  /* ================= LOADING ================= */

  if (loading) {
    return (
      <p className="text-center mt-20 text-lg text-gray-600">
        Loading interview history...
      </p>
    );
  }


  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-gray-100 p-8">

      <div className="max-w-5xl mx-auto bg-white p-6 rounded-xl shadow-lg">


        {/* ================= HEADER ================= */}

        <div className="flex justify-between items-center mb-6">

          <h1 className="text-2xl font-bold text-indigo-700">
            🎤 Interview History
          </h1>

          <button
            onClick={() => navigate("/employee")}
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
          >
            ⬅ Dashboard
          </button>

        </div>


        {/* ================= EMPTY ================= */}

        {results.length === 0 ? (

          <div className="text-center py-20">

            <p className="text-gray-500 mb-4">
              No interviews attempted yet
            </p>

            <button
              onClick={() => navigate("/employee/mock-interview")}
              className="bg-green-600 text-white px-6 py-2 rounded"
            >
              Start Interview
            </button>

          </div>

        ) : (

          /* ================= TABLE ================= */

          <div className="overflow-x-auto">

            <table className="w-full border-collapse">


              <thead>

                <tr className="bg-indigo-50 text-indigo-700">

                  <th className="p-3 text-left">#</th>
                  <th className="p-3 text-left">Level</th>
                  <th className="p-3 text-left">Score</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Answered</th>
                  <th className="p-3 text-left">Skipped</th>
                  <th className="p-3 text-left">Date</th>

                </tr>

              </thead>


              <tbody>

                {results.map((r, index) => (

                  <tr
                    key={r._id}
                    className="border-b hover:bg-gray-50"
                  >


                    {/* Attempt */}
                    <td className="p-3 font-semibold">
                      {index + 1}
                    </td>


                    {/* Level */}
                    <td className="p-3">

                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold
                                    ${getLevelColor(r.level)}`}
                      >
                        {r.level ? r.level.toUpperCase() : "N/A"}
                      </span>

                    </td>


                    {/* Score */}
                    <td className="p-3 font-bold text-indigo-600">
                      {r.score}%
                    </td>


                    {/* Status */}
                    <td className="p-3">

                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold
                                    ${getStatusColor(r.status)}`}
                      >
                        {r.status}
                      </span>

                    </td>


                    {/* Answered */}
                    <td className="p-3 text-green-600 font-semibold">
                      {r.answered}
                    </td>


                    {/* Skipped */}
                    <td className="p-3 text-red-600 font-semibold">
                      {r.skipped}
                    </td>


                    {/* Date */}
                    <td className="p-3 text-gray-600 text-sm">
                      {formatDate(r.createdAt)}
                    </td>


                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        )}

      </div>

    </div>
  );
};

export default InterviewHistory;