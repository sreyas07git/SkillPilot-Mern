import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import {
  FaReact,
  FaPython,
  FaAws,
  FaDatabase,
  FaJava,
  FaCloud,
  FaUserTie,
  FaLaptopCode
} from "react-icons/fa";

import "../styles/courses.css";

const EmployeeCourses = () => {

  const [allCourses, setAllCourses] = useState([]);
  const [enrolled, setEnrolled] = useState([]);
  const [category, setCategory] = useState("all");

  const navigate = useNavigate();


  /* ================= FETCH ================= */

  const fetchData = async () => {
    try {

      const [enrollRes, courseRes] = await Promise.all([
        api.get("/api/enrollments"),
        api.get("/api/courses"),
      ]);

      setEnrolled(enrollRes.data || []);
      setAllCourses(courseRes.data || []);

    } catch {
      toast.error("Failed to load courses");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);


  /* ================= HELPERS ================= */

  const isEnrolled = (id) =>
    enrolled.find(c => c._id === id);

  const handleStart = (id) => {
    navigate(`/course/${id}`);
  };

  const handleEnroll = async (id) => {
    try {

      await api.post("/api/enroll", { courseId: id });

      toast.success("Enrolled Successfully!");
      fetchData();

    } catch {
      toast.error("Already enrolled");
    }
  };


  /* ================= FILTER ================= */

  const filteredCourses = allCourses.filter(course => {

    if (category === "all") return true;
    if (category === "dev") return course.category === "Development";
    if (category === "data") return course.category === "Data & AI";
    if (category === "cloud") return course.category === "Cloud";
    if (category === "soft") return course.category === "Soft Skills";

    return true;

  });


  return (

    <div className="courses-page">


      {/* HEADER */}

      <div className="courses-header">

        <h1>
          Curated <span style={{ color: "#00d4ff" }}>Courses</span> for Every Role
        </h1>

        <p>
          Structured, beginner-to-expert paths built for real-world employee needs.
        </p>

      </div>



      {/* TABS */}

      <div className="tab-bar">

        <Tab name="All" value="all" state={category} set={setCategory} />
        <Tab name="Development" value="dev" state={category} set={setCategory} />
        <Tab name="Data & AI" value="data" state={category} set={setCategory} />
        <Tab name="Cloud" value="cloud" state={category} set={setCategory} />
        <Tab name="Soft Skills" value="soft" state={category} set={setCategory} />

      </div>



      {/* GRID */}

      <div className="courses-grid">

        {filteredCourses.length === 0 && (
          <p style={{ color: "#9CA3AF", padding: "30px" }}>
            No courses available in this category.
          </p>
        )}

        {filteredCourses.map(course => {

          const enrolledCourse = isEnrolled(course._id);
          const progress = enrolledCourse?.progress || 0;

          return (

            <div key={course._id} className="course-card">


              {/* THUMB */}

              <div
                className="course-thumb"
                style={{
                  backgroundImage: `url(${getCourseBackground(course.title)})`
                }}
              />
              


              {/* BODY */}

              <div className="course-body">

                <div
                  className="course-tag"
                  style={{ color: getColor(course.category) }}
                >
                  {getLabel(course.category)}
                </div>

                <h4>{course.title}</h4>

                <div className="course-meta">

                  <span>📹 {course.videos || 20}</span>
                  <span>⏱ {course.duration || "10h"}</span>
                  <span>⭐ {course.rating || "4.5"}</span>

                </div>


                {/* PROGRESS */}

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>


                {/* FOOTER */}

                <div className="course-footer">

                  <span>
                    {progress ? `${progress}% complete` : "Not started"}
                  </span>


                  {enrolledCourse ? (

                    <button
                      onClick={() => handleStart(course._id)}
                      className="course-btn"
                    >
                      Continue →
                    </button>

                  ) : (

                    <button
                      onClick={() => handleEnroll(course._id)}
                      className="course-btn"
                    >
                      Enroll →
                    </button>

                  )}

                </div>

              </div>

            </div>

          );

        })}

      </div>

    </div>

  );
};



/* ================= COURSE BACKGROUND ================= */

const getCourseBackground = (title) => {

  const t = title.toLowerCase();

  if (t.includes("react")) return "/course-bg/react.jpg";
  if (t.includes("python")) return "/course-bg/python.jpg";
  if (t.includes("aws")) return "/course-bg/aws.jpg";
  if (t.includes("data")) return "/course-bg/data.jpg";
  if (t.includes("sql")) return "/course-bg/sql.jpg";
  if (t.includes("network")) return "/course-bg/network.jpg";
  if (t.includes("flutter")) return "/course-bg/flutter.jpg";
  if (t.includes("cloud")) return "/course-bg/cloud.jpg";
  if (t.includes("html")) return "/course-bg/html.jpg";
  if (t.includes("css")) return "/course-bg/css.jpg";
  if (t.includes("javascript")) return "/course-bg/javascript.jpg";
  if (t.includes("git")) return "/course-bg/git.jpg";
  if (t.includes("node")) return "/course-bg/node.jpg";
  if (t.includes("mongodb")) return "/course-bg/mongodb.jpg";
  if (t.includes("cloud")) return "/course-bg/cloud.jpg";
  if (t.includes("cloud security")) return "/course-bg/cloudsecurity.jpg";
  if (t.includes("communication")) return "/course-bg/communication.jpg";
  if (t.includes("leadership")) return "/course-bg/leadership.jpg";
  if (t.includes("aws")) return "/course-bg/aws.jpg";
  if (t.includes("azure")) return "/course-bg/azure.jpg";
  if (t.includes("time")) return "/course-bg/time.jpg";
  if (t.includes("teamwork")) return "/course-bg/teamwork.jpg";   

  return "/course-bg/default.jpg";
};



/* ================= HELPERS ================= */

const getColor = (cat) => {

  switch (cat) {
    case "Development": return "#00d4ff";
    case "Data & AI": return "#10b981";
    case "Cloud": return "#f59e0b";
    case "Soft Skills": return "#a78bfa";
    default: return "#00d4ff";
  }

};


const getLabel = (cat) => {

  return cat || "General";

};



/* ================= TAB ================= */

const Tab = ({ name, value, state, set }) => {

  return (

    <button
      onClick={() => set(value)}
      className={`tab ${state === value ? "active" : ""}`}
    >
      {name}
    </button>

  );

};

export default EmployeeCourses;