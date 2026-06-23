import React, { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { toast, ToastContainer } from "react-toastify";
import {
  Book, BarChart2, User, MessageSquare, 
  ChevronLeft, ChevronRight, Plus, 
  Settings, Layers, Search, Filter
} from "lucide-react";
import "react-toastify/dist/ReactToastify.css";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    users: 0,
    courses: 0,
    enrollments: 0,
    completedCount: 0,
    avgInterview: 0,
    avgAptitude: 0,
    avgProgress: 0,
    avgReadiness: 0,
  });

  const [courses, setCourses] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const coursesPerPage = 5;

  /* ================= FETCH DATA ================= */
  const fetchDashboardData = async () => {
    try {
      const [statsRes, courseRes] = await Promise.all([
        api.get("/api/admin/stats"),
        api.get("/api/courses")
      ]);

      setStats({
        users: statsRes.data.totalUsers || 0,
        courses: statsRes.data.totalCourses || 0,
        enrollments: statsRes.data.totalEnrollments || 0,
        completedCount: statsRes.data.completedCount || 0,
        avgInterview: statsRes.data.avgInterview || 0,
        avgAptitude: statsRes.data.avgAptitude || 0,
        avgProgress: statsRes.data.avgProgress || 0,
        avgReadiness: statsRes.data.avgReadiness || 0,
      });

      setCourses(courseRes.data || []);
    } catch {
      toast.error("Cloud sync failed. Check server status.");
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  /* ================= FILTERING & PAGINATION ================= */
  const filtered = courses.filter((c) => {
    const matchesSearch = c.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesLevel = levelFilter ? c.level === levelFilter : true;
    return matchesSearch && matchesLevel;
  });

  const totalPages = Math.ceil(filtered.length / coursesPerPage);
  const paginated = filtered.slice(
    (currentPage - 1) * coursesPerPage,
    currentPage * coursesPerPage
  );

  /* ================= ACTIONS ================= */
  const handleDeleteCourse = async (id) => {
    if (!window.confirm("Permanent delete? This will remove all associated lessons.")) return;
    try {
      await api.delete(`/api/courses/${id}`);
      toast.success("Course purged successfully");
      fetchDashboardData();
    } catch {
      toast.error("Deletion protocol failed");
    }
  };

  return (
    <div className="min-h-screen bg-[#0b1220] text-white p-4 md:p-8">
      <ToastContainer theme="dark" />

      <div className="max-w-7xl mx-auto space-y-10">
        
        {/* HEADER SECTION */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight">
              Admin <span className="text-cyan-400">Dashboard</span>
            </h1>
            <p className="text-gray-400 mt-1 flex items-center gap-2">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              Real-time System Analytics & Management
            </p>
          </div>

          <button
            onClick={() => navigate("/admin/create-course")}
            className="bg-cyan-500 hover:bg-cyan-600 px-6 py-3 rounded-2xl flex items-center gap-2 font-bold transition-all shadow-lg shadow-cyan-500/20 active:scale-95"
          >
            <Plus size={20}/> New Course
          </button>
        </header>

        {/* STATS GRID */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Users" value={stats.users} icon={<User className="text-blue-500" size={18}/>} />
          <StatCard title="Active Courses" value={stats.courses} icon={<Book className="text-emerald-500" size={18}/>} />
          <StatCard title="Enrollments" value={stats.enrollments} icon={<Layers className="text-amber-500" size={18}/>} />
          <StatCard title="Completions" value={stats.completedCount} icon={<Settings className="text-purple-500" size={18}/>} />
        </section>

        {/* ANALYTICS CHARTS */}
        <section className="grid lg:grid-cols-2 gap-8">
          <DashboardCard title="Performance Benchmarks (Avg %)">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={[
                { name: "Interview", val: stats.avgInterview },
                { name: "Aptitude", val: stats.avgAptitude },
                { name: "Progress", val: stats.avgProgress },
                { name: "Readiness", val: stats.avgReadiness },
              ]}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="name" stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                    cursor={{fill: '#1f2937'}} 
                    contentStyle={{backgroundColor: '#111827', border: '1px solid #374151', borderRadius: '12px'}} 
                />
                <Bar dataKey="val" fill="#06b6d4" radius={[6, 6, 0, 0]} barSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </DashboardCard>

          <DashboardCard title="Ecosystem Distribution">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Users", value: stats.users },
                    { name: "Courses", value: stats.courses },
                    { name: "Enrollments", value: stats.enrollments },
                  ]}
                  innerRadius={70} outerRadius={95} paddingAngle={8} dataKey="value"
                >
                  <Cell fill="#6366f1" stroke="none" />
                  <Cell fill="#10b981" stroke="none" />
                  <Cell fill="#f59e0b" stroke="none" />
                </Pie>
                <Tooltip />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '10px'}} />
              </PieChart>
            </ResponsiveContainer>
          </DashboardCard>
        </section>

        {/* COURSE INVENTORY TABLE */}
        <DashboardCard title="Course Repository">
          <div className="flex flex-col md:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input
                placeholder="Search courses..."
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0f172a] border border-gray-800 pl-12 pr-4 py-3 rounded-2xl outline-none focus:border-cyan-500 transition-all placeholder:text-gray-600"
              />
            </div>
            
            <div className="relative">
              <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <select
                onChange={(e) => setLevelFilter(e.target.value)}
                className="bg-[#0f172a] border border-gray-800 pl-12 pr-10 py-3 rounded-2xl outline-none focus:border-cyan-500 cursor-pointer appearance-none"
              >
                <option value="">All Levels</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-gray-800 bg-[#0f172a]/50">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0f172a] text-gray-500 uppercase text-[11px] tracking-widest font-bold">
                <tr>
                  <th className="p-5">Course Title</th>
                  <th className="p-5">Expertise Level</th>
                  <th className="p-5 text-right">Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800">
                {paginated.length > 0 ? paginated.map((c) => (
                  <tr key={c._id} className="hover:bg-gray-800/20 transition-colors group">
                    <td className="p-5 font-semibold text-gray-100 group-hover:text-cyan-400 transition-colors">
                      {c.title}
                    </td>
                    <td className="p-5">
                      <span className="bg-gray-800/80 text-gray-400 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-tight border border-gray-700">
                        {c.level}
                      </span>
                    </td>
                    <td className="p-5 text-right">
                      <div className="flex justify-end gap-3">
                        <button 
                          onClick={() => navigate(`/admin/courses/${c._id}/edit`)}
                          className="px-3 py-1 text-amber-400 hover:bg-amber-400/10 rounded-lg transition-all"
                        >
                          Edit
                        </button>
                        <button 
                          onClick={() => navigate(`/admin/courses/${c._id}/lessons`)}
                          className="px-3 py-1 bg-blue-500/10 text-blue-400 rounded-lg hover:bg-blue-500/20 transition-all border border-blue-500/20"
                        >
                          Lessons
                        </button>
                        <button 
                          onClick={() => handleDeleteCourse(c._id)}
                          className="px-3 py-1 text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="3" className="p-20 text-center text-gray-500 italic">
                      No courses found matching your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* TABLE PAGINATION */}
          <div className="flex justify-between items-center mt-8">
            <p className="text-sm text-gray-500">
              Showing <span className="text-gray-300 font-bold">{paginated.length}</span> of {filtered.length} courses
            </p>
            <div className="flex gap-2">
              <button 
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => p - 1)}
                className="p-3 border border-gray-800 rounded-xl disabled:opacity-20 hover:bg-gray-800 transition-all"
              >
                <ChevronLeft size={20}/>
              </button>
              <button 
                disabled={currentPage === totalPages || totalPages === 0}
                onClick={() => setCurrentPage(p => p + 1)}
                className="p-3 border border-gray-800 rounded-xl disabled:opacity-20 hover:bg-gray-800 transition-all"
              >
                <ChevronRight size={20}/>
              </button>
            </div>
          </div>
        </DashboardCard>
      </div>
    </div>
  );
};

/* ================= COMPACT UI COMPONENTS ================= */

const StatCard = ({ title, value, icon }) => (
  <div className="bg-[#111827] p-7 rounded-3xl border border-gray-800 shadow-xl hover:border-gray-700 transition-all group">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-gray-800/50 rounded-2xl group-hover:scale-110 transition-transform">
        {icon}
      </div>
    </div>
    <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">{title}</p>
    <h3 className="text-3xl font-black mt-1 tracking-tight">{value.toLocaleString()}</h3>
  </div>
);

const DashboardCard = ({ title, children }) => (
  <div className="bg-[#111827] border border-gray-800 rounded-[2rem] p-8 shadow-2xl">
    <div className="flex items-center gap-3 mb-8">
      <div className="w-1.5 h-6 bg-cyan-500 rounded-full"></div>
      <h3 className="font-bold text-gray-200 uppercase text-xs tracking-widest">{title}</h3>
    </div>
    {children}
  </div>
);

export default AdminDashboard;