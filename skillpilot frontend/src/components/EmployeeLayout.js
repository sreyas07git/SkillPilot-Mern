import React from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  User,
  Brain,
  MessageCircle,
  Mic,
  FileText,
  LogOut,
} from "lucide-react";

const EmployeeLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  return (
    <div className="flex min-h-screen bg-[#0b1220] text-white">

      {/* SIDEBAR */}
      <div className="w-64 bg-gradient-to-b from-[#0f1620] to-[#0c1420] p-6 hidden md:block border-r border-[#1e2d45]">

        <h2 className="text-2xl font-bold text-cyan-400 mb-10 tracking-wide">
          SkillPilot
        </h2>

        <nav className="space-y-3">

          <MenuBtn icon={<LayoutDashboard size={18} />} text="Dashboard" link="/employee" location={location} />
          <MenuBtn icon={<BookOpen size={18} />} text="Courses" link="/employee/courses" location={location} />
          <MenuBtn icon={<User size={18} />} text="Profile" link="/employee/profile" location={location} />
          <MenuBtn icon={<Brain size={18} />} text="Skill Gap" link="/employee/skill-gap" location={location} />
          <MenuBtn icon={<MessageCircle size={18} />} text="Community" link="/community" location={location} />
          <MenuBtn icon={<Mic size={18} />} text="Mock Interview" link="/employee/mock-interview" location={location} />
          <MenuBtn icon={<FileText size={18} />} text="Aptitude Test" link="/employee/aptitude-test" location={location} />

          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-4 py-2 rounded-lg text-red-400 hover:bg-red-900/20 transition mt-6"
          >
            <LogOut size={18} />
            Logout
          </button>

        </nav>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 p-10">
        <Outlet />
      </div>

    </div>
  );
};

const MenuBtn = ({ text, link, icon, location }) => {
  const navigate = useNavigate();
  const isActive = location.pathname.startsWith(link);

  return (
    <button
      onClick={() => navigate(link)}
      className={`flex items-center gap-3 w-full px-4 py-2 rounded-lg transition ${
        isActive
          ? "bg-cyan-500/20 text-cyan-400 border border-cyan-400"
          : "hover:bg-[#1f2937] text-gray-300"
      }`}
    >
      {icon}
      {text}
    </button>
  );
};

export default EmployeeLayout;