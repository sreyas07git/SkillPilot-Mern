import React, { useEffect, useState } from "react";
import api from "../api";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import { toast } from "react-toastify";

const AdminAnalytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH STATS ================= */

  const fetchStats = async () => {
    try {
      const res = await api.get("/api/admin/stats");
      setStats(res.data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  /* ================= LOADING ================= */

  if (loading) {
    return <p className="text-center mt-10">Loading analytics...</p>;
  }

  if (!stats) {
    return <p className="text-center mt-10">No data available</p>;
  }

  /* ================= DATA ================= */

  const userData = [
    { name: "Users", value: stats.totalUsers },
    { name: "Courses", value: stats.totalCourses },
    { name: "Enrollments", value: stats.totalEnrollments },
  ];

  const performanceData = [
    { name: "Interview Avg", value: stats.avgInterview },
    { name: "Aptitude Avg", value: stats.avgAptitude },
    { name: "Progress Avg", value: stats.avgProgress },
    { name: "Readiness", value: stats.avgReadiness },
  ];

  const COLORS = ["#6366F1", "#10B981", "#F59E0B", "#EF4444"];

  /* ================= UI ================= */

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-indigo-700 mb-6">
        📊 Admin Analytics Dashboard
      </h1>

      {/* SUMMARY CARDS */}
      <div className="grid md:grid-cols-4 gap-6 mb-8">

        <SummaryCard title="Total Users" value={stats.totalUsers} />
        <SummaryCard title="Total Courses" value={stats.totalCourses} />
        <SummaryCard title="Total Enrollments" value={stats.totalEnrollments} />
        <SummaryCard title="Active Users" value={stats.activeUsers} />

      </div>

      {/* CHARTS */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">

        {/* BAR CHART */}
        <div className="bg-white p-4 rounded shadow">

          <h3 className="font-semibold mb-3">
            📈 Platform Performance
          </h3>

          <ResponsiveContainer width="100%" height={300}>

            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#6366F1" />
            </BarChart>

          </ResponsiveContainer>

        </div>


        {/* PIE CHART */}
        <div className="bg-white p-4 rounded shadow">

          <h3 className="font-semibold mb-3">
            👥 System Overview
          </h3>

          <ResponsiveContainer width="100%" height={300}>

            <PieChart>

              <Pie
                data={userData}
                dataKey="value"
                nameKey="name"
                outerRadius={100}
                label
              >
                {userData.map((_, i) => (
                  <Cell key={i} fill={COLORS[i]} />
                ))}
              </Pie>

              <Tooltip />
              <Legend />

            </PieChart>

          </ResponsiveContainer>

        </div>

      </div>


      {/* DETAILS */}
      <div className="bg-white p-6 rounded shadow">

        <h3 className="font-semibold mb-4">
          📋 System Statistics
        </h3>

        <div className="grid md:grid-cols-2 gap-4">

          <StatRow label="Average Interview Score" value={`${stats.avgInterview}%`} />
          <StatRow label="Average Aptitude Score" value={`${stats.avgAptitude}%`} />
          <StatRow label="Average Progress" value={`${stats.avgProgress}%`} />
          <StatRow label="Average Readiness" value={`${stats.avgReadiness}%`} />

        </div>

      </div>

    </div>
  );
};


/* ================= COMPONENTS ================= */

const SummaryCard = ({ title, value }) => (
  <div className="bg-white p-5 rounded shadow text-center">
    <p className="text-gray-500">{title}</p>
    <p className="text-3xl font-bold text-indigo-600">
      {value}
    </p>
  </div>
);


const StatRow = ({ label, value }) => (
  <div className="flex justify-between border-b pb-2">
    <span>{label}</span>
    <span className="font-semibold">{value}</span>
  </div>
);


export default AdminAnalytics;