import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import {
  Home,
  Book,
  BarChart2,
  LogOut,
  User,
  MessageCircle,
} from "lucide-react";

const AdminLayout = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-[#0b1220] text-white">

      {/* SIDEBAR */}
      <aside className="w-64 bg-[#111827] border-r border-[#1f2937] p-6 hidden md:block">

        <h2 className="text-2xl font-bold text-cyan-400 mb-10">
          SkillPilot Admin
        </h2>

        <nav className="space-y-3">

          <SidebarItem
            icon={<Home size={18} />}
            label="Dashboard"
            onClick={() => navigate("/admin")}
          />

          <SidebarItem
            icon={<MessageCircle size={18} />}
            label="Rooms"
            onClick={() => navigate("/admin/rooms")}
          />

          <SidebarItem
            icon={<User size={18} />}
            label=" Manage Users"
            onClick={() => navigate("/admin/users")}
          />

          <SidebarItem
          icon={<Book size={18} />}
          label=" User Feedbacks"
          onClick={() => navigate("/admin/feedback")}
        />

          <SidebarItem
            icon={<Book size={18} />}
            label="Quiz Builder"
            onClick={() => navigate("/admin/quiz-builder")}
          />

          <SidebarItem
            icon={<User size={18} />}
            label="Interview"
            onClick={() => navigate("/admin/interview")}
          />

          <SidebarItem
            icon={<BarChart2 size={18} />}
            label="Results"
            onClick={() => navigate("/admin/quiz-results")}
          />

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 text-red-400 px-4 py-2 rounded-lg hover:bg-red-500/10 w-full"
          >
            <LogOut size={18} />
            Logout
          </button>

        </nav>
      </aside>

      {/* PAGE CONTENT */}
      <main className="flex-1 p-8">
        <Outlet />
      </main>

    </div>
  );
};

const SidebarItem = ({ icon, label, onClick }) => (
  <button
    onClick={onClick}
    className="flex items-center gap-3 px-4 py-2 rounded-lg w-full text-left text-gray-300 hover:bg-cyan-500/10 hover:text-cyan-400 transition"
  >
    {icon}
    {label}
  </button>
);

export default AdminLayout;