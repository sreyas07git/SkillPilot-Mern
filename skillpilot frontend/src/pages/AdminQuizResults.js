import React, { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import { 
  Users, 
  CheckCircle, 
  XCircle, 
  BarChart3, 
  Search, 
  Calendar,
  ChevronRight
} from "lucide-react";

const AdminQuizResults = () => {
  const navigate = useNavigate();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  /* ================= FETCH RESULTS ================= */

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const res = await api.get("/api/admin/quiz-results");
        setResults(res.data || []);
      } catch (err) {
        console.error("Fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, []);

  /* ================= CALCULATE STATS ================= */

  const totalAttempts = results.length;
  const passedCount = results.filter(r => r.passed).length;
  const passRate = totalAttempts > 0 ? ((passedCount / totalAttempts) * 100).toFixed(1) : 0;
  const avgScore = totalAttempts > 0 
    ? (results.reduce((acc, curr) => acc + curr.percentage, 0) / totalAttempts).toFixed(1) 
    : 0;

  /* ================= FILTER LOGIC ================= */

  const filteredResults = results.filter(r => 
    r.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.course?.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-[#0b1220] text-white">
      <main className="flex-1 p-8 space-y-8 max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
              Quiz Analytics
            </h1>
            <p className="text-gray-400 text-sm mt-1">Monitor learner performance and course difficulty</p>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text"
              placeholder="Search learner or course..."
              className="bg-[#111827] border border-gray-800 rounded-xl py-2 pl-10 pr-4 w-full md:w-64 focus:ring-2 focus:ring-cyan-500 outline-none transition"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatCard icon={<BarChart3 className="text-blue-400" />} label="Total Attempts" value={totalAttempts} />
          <StatCard icon={<CheckCircle className="text-emerald-400" />} label="Total Passes" value={passedCount} />
          <StatCard icon={<Users className="text-purple-400" />} label="Pass Rate" value={`${passRate}%`} />
          <StatCard icon={<XCircle className="text-orange-400" />} label="Avg. Score" value={`${avgScore}%`} />
        </div>

        {/* Main Table */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-500 mb-4"></div>
            <p className="text-gray-400">Aggregating analytics data...</p>
          </div>
        ) : filteredResults.length === 0 ? (
          <div className="bg-[#111827] border border-gray-800 rounded-2xl p-20 text-center">
            <BarChart3 size={48} className="mx-auto text-gray-700 mb-4" />
            <p className="text-gray-500">No matching quiz results found</p>
          </div>
        ) : (
          <div className="bg-[#111827] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0f172a] border-b border-gray-800 text-gray-400 text-xs uppercase tracking-wider">
                  <th className="p-4 font-semibold">Learner</th>
                  <th className="p-4 font-semibold">Course</th>
                  <th className="p-4 font-semibold text-center">Score</th>
                  <th className="p-4 font-semibold text-center">Status</th>
                  <th className="p-4 font-semibold text-center">Attempt</th>
                  <th className="p-4 font-semibold text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {filteredResults.map((r, index) => (
                  <tr key={r._id || index} className="hover:bg-gray-800/30 transition-colors group">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-cyan-500/10 flex items-center justify-center text-cyan-400 font-bold text-xs">
                          {r.user?.name?.charAt(0) || "?"}
                        </div>
                        <div>
                          <div className="text-sm font-medium text-gray-100">{r.user?.name || "Unknown"}</div>
                          <div className="text-xs text-gray-500">{r.user?.email || ""}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="text-sm text-gray-300">{r.course?.title || "N/A"}</span>
                    </td>

                    <td className="p-4 text-center">
                      <div className="text-sm font-semibold">{r.percentage}%</div>
                      <div className="text-[10px] text-gray-500">{r.score}/{r.total} pts</div>
                    </td>

                    <td className="p-4 text-center">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        r.passed 
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                          : "bg-red-500/10 text-red-400 border-red-500/20"
                      }`}>
                        {r.passed ? "Passed" : "Failed"}
                      </span>
                    </td>

                    <td className="p-4 text-center">
                      <span className="text-xs text-gray-400 bg-gray-800 px-2 py-1 rounded">#{r.attemptNumber}</span>
                    </td>

                    <td className="p-4 text-right">
                      <div className="text-xs text-gray-300 flex items-center justify-end gap-1">
                        <Calendar size={12} className="text-gray-500" />
                        {r.submittedAt ? new Date(r.submittedAt).toLocaleDateString() : "N/A"}
                      </div>
                      <div className="text-[10px] text-gray-500">
                         {r.submittedAt 
  ? new Date(r.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) 
  : ""}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
};

/* ================= SUB-COMPONENTS ================= */

const StatCard = ({ icon, label, value }) => (
  <div className="bg-[#111827] border border-gray-800 p-5 rounded-2xl shadow-sm">
    <div className="flex items-center gap-3 mb-2">
      <div className="p-2 bg-gray-800 rounded-lg">{icon}</div>
      <span className="text-gray-400 text-xs font-medium uppercase tracking-wider">{label}</span>
    </div>
    <div className="text-2xl font-bold text-white">{value}</div>
  </div>
);

export default AdminQuizResults;