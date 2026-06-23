import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import api from "./api";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/* ================= PAGES ================= */

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

import AdminDashboard from "./pages/AdminDashboard";
import EmployeeDashboard from "./pages/EmployeeDashboard";
import CourseLearningPage from "./pages/CourseLearningPage";
import QuizPage from "./pages/QuizPage";
import CourseDetailsPage from "./pages/CourseDetailsPage";

import AdminUsers from "./pages/AdminUsers";
import AdminQuizBuilder from "./pages/AdminQuizBuilder";
import AdminQuizResults from "./pages/AdminQuizResults";
import AdminCourseLessons from "./pages/AdminCourseLessons";
import AdminRooms from "./pages/AdminRooms";

import AdminFeedback from "./pages/AdminFeedback";
import AdminInterview from "./pages/AdminInterview";
import AdminAptitude from "./pages/AdminAptitude";

import AdminCreateCourse from "./pages/AdminCreateCourse";

import SkillGapAnalyzer from "./pages/SkillGapAnalyzer";
import MockInterview from "./pages/MockInterview";
import CertificatePage from "./pages/CertificatePage";

import InterviewHistory from "./pages/InterviewHistory";
import InterviewReportPage from "./pages/InterviewReportPage";

import AptitudeTest from "./pages/AptitudeTest";
import AptitudeResult from "./pages/AptitudeResult";
import AptitudeHistory from "./pages/AptitudeHistory";

import Profile from "./pages/Profile";
import Community from "./pages/Community";
import EmployeeCourses from "./pages/EmployeeCourses";

/* ================= COMPONENTS ================= */

import SupportChatbot from "./components/SupportChatbot";

/* ================= LAYOUTS ================= */

import PrivateRoute from "./PrivateRoute";
import Layout from "./components/Layout";
import EmployeeLayout from "./components/EmployeeLayout";
import AdminLayout from "./components/AdminLayout";

function App() {

/* ================= ONLINE STATUS PING ================= */

useEffect(() => {

const token = localStorage.getItem("token");
if (!token) return;

const ping = async () => {
  try {
    await api.put("/api/users/me/active");
  } catch {
    console.log("Ping failed");
  }
};

ping();
const interval = setInterval(ping, 30000);

return () => clearInterval(interval);

}, []);

return (

<Router>

<Routes>

{/* ================= PUBLIC ROUTES ================= */}

<Route path="/" element={<Home />} />
<Route path="/login" element={<Login />} />
<Route path="/register" element={<Register />} />
<Route path="/course-details/:id" element={<CourseDetailsPage />} />


{/* ================= MAIN LAYOUT ================= */}

<Route
element={
<PrivateRoute allowedRoles={["admin","employee"]}>
<Layout />
</PrivateRoute>
}
>

{/* ================= EMPLOYEE ROUTES ================= */}

<Route
element={
<PrivateRoute allowedRoles={["employee"]}>
<EmployeeLayout />
</PrivateRoute>
}
>

<Route path="/employee" element={<EmployeeDashboard />} />
<Route path="/employee/courses" element={<EmployeeCourses />} />
<Route path="/employee/skill-gap" element={<SkillGapAnalyzer />} />
<Route path="/employee/mock-interview" element={<MockInterview />} />
<Route path="/employee/aptitude-test" element={<AptitudeTest />} />
<Route path="/employee/aptitude-result" element={<AptitudeResult />} />
<Route path="/employee/aptitude-history" element={<AptitudeHistory />} />
<Route path="/employee/profile" element={<Profile />} />
<Route path="/employee/interview-history" element={<InterviewHistory />} />
<Route path="/employee/interview-report" element={<InterviewReportPage />} />
<Route path="/community" element={<Community />} />

</Route>


{/* ================= ADMIN ROUTES ================= */}

<Route
element={
<PrivateRoute allowedRoles={["admin"]}>
<AdminLayout />
</PrivateRoute>
}
>

<Route path="/admin" element={<AdminDashboard />} />

<Route path="/admin/rooms" element={<AdminRooms />} />

<Route path="/admin/users" element={<AdminUsers />} />

<Route path="/admin/create-course" element={<AdminCreateCourse />} />

<Route path="/admin/courses/:id/edit" element={<AdminCreateCourse />} />

<Route path="/admin/courses/:id/lessons" element={<AdminCourseLessons />} />

<Route path="/admin/quiz-builder" element={<AdminQuizBuilder />} />

<Route path="/admin/quiz-results" element={<AdminQuizResults />} />

<Route path="/admin/feedback" element={<AdminFeedback />} />

<Route path="/admin/interview" element={<AdminInterview />} />

<Route path="/admin/aptitude" element={<AdminAptitude />} />

</Route>


{/* ================= COMMON ROUTES ================= */}

<Route path="/course/:id" element={<CourseLearningPage />} />

<Route path="/quiz/:courseId" element={<QuizPage />} />

<Route path="/certificate/:id" element={<CertificatePage />} />

</Route>


{/* ================= FALLBACK ================= */}

<Route path="*" element={<Home />} />

</Routes>


<ToastContainer
position="top-right"
autoClose={3000}
hideProgressBar={false}
newestOnTop
closeOnClick
pauseOnHover
/>


{/* ================= CHATBOT ================= */}

<SupportChatbot />

</Router>

);
}

export default App;