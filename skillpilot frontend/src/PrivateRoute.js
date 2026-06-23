import React from "react";
import { Navigate } from "react-router-dom";

const PrivateRoute = ({ children, allowedRoles }) => {
  const token =
  localStorage.getItem("token") || sessionStorage.getItem("token");
const role =
  localStorage.getItem("role") || sessionStorage.getItem("role");

  if (!token) {
    // 🚫 Not logged in
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // 🚫 Logged in but wrong role (e.g., employee trying to access admin)
    return <Navigate to="/" replace />;
  }

  // ✅ Access granted
  return children;
};

export default PrivateRoute;
