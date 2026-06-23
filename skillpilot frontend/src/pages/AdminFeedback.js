import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import { MessageSquare, Star, BookOpen, User, Calendar } from "lucide-react";

const AdminFeedback = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/feedback/admin/all");
      setFeedbacks(res.data);
    } catch {
      toast.error("Failed to load feedback");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, []);

  return (
    <div className="p-8 text-white min-h-screen bg-[#0f172a]">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white italic">
            📋 Course Feedback
          </h1>
          <p className="text-gray-400 mt-1">Monitor and review student experience across courses.</p>
        </div>
        <div className="bg-indigo-600/10 border border-indigo-500/20 px-4 py-2 rounded-lg">
          <span className="text-indigo-400 font-medium text-sm">Total Reviews: {feedbacks.length}</span>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-[#111827] rounded-xl border border-gray-800 overflow-hidden shadow-xl">
        <table className="w-full text-left">
          <thead className="bg-gray-800/50 text-gray-400 uppercase text-xs font-semibold">
            <tr>
              <th className="p-4 border-b border-gray-700">Student & Course</th>
              <th className="p-4 border-b border-gray-700">Rating</th>
              <th className="p-4 border-b border-gray-700">Comment</th>
              <th className="p-4 border-b border-gray-700 text-right">Date</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-800">
            {feedbacks.length > 0 ? (
              feedbacks.map((f) => (
                <tr key={f._id} className="hover:bg-gray-800/30 transition-colors group">
                  {/* User & Course Column */}
                  <td className="p-4">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold shrink-0">
                        {f.user?.name?.charAt(0) || "U"}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-100 leading-tight">
                          {f.user?.name || "Anonymous"}
                        </p>
                        <p className="text-xs text-gray-500 mb-1">{f.user?.email}</p>
                        <div className="flex items-center gap-1 text-xs text-indigo-400 font-medium bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded w-fit">
                          <BookOpen size={10} /> {f.course?.title}
                        </div>
                      </div>
                    </div>
                  </td>

                  {/* Rating Column */}
                  <td className="p-4">
                    <div className="flex items-center gap-0.5">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={14}
                          className={`${
                            i < f.rating ? "fill-amber-400 text-amber-400" : "text-gray-700"
                          }`}
                        />
                      ))}
                    </div>
                  </td>

                  {/* Comment Column */}
                  <td className="p-4 max-w-xs">
                    <div className="flex items-start gap-2 group-hover:text-gray-200 transition-colors">
                      <MessageSquare size={14} className="text-gray-600 shrink-0 mt-1" />
                      <p className="text-sm text-gray-400 line-clamp-2">
                        {f.comment || <span className="italic opacity-50 underline decoration-gray-700">No comment provided</span>}
                      </p>
                    </div>
                  </td>

                  {/* Date Column */}
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-1 text-xs text-gray-500 font-mono">
                      <Calendar size={12} />
                      {new Date(f.createdAt).toLocaleDateString()}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              !loading && (
                <tr>
                  <td colSpan="4" className="p-16 text-center text-gray-500">
                    <MessageSquare size={48} className="mx-auto mb-4 opacity-10" />
                    <p className="text-lg font-medium opacity-40">No feedback entries found.</p>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>

        {/* Loading Spinner */}
        {loading && (
          <div className="p-10 text-center text-indigo-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current mx-auto"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminFeedback;