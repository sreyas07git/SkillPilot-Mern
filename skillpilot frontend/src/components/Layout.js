import React from "react";
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const Layout = () => {
  return (
    <div className="bg-[#0b1220] text-white min-h-screen">

      {/* Navbar */}
      <Navbar />

      {/* Page Content */}
      <div>
        <Outlet />
      </div>

    </div>
  );
};

export default Layout;