import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const CourseDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/courses/${id}`);
        const data = await res.json();
        setCourse(data);
      } catch (err) {
        console.error("Failed to load course");
      }
    };

    fetchCourse();
  }, [id]);

  if (!course)
    return <div className="text-white p-10">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#020617] text-white">

      

      {/* ================= INFO STRIP ================= */}
      <div className="bg-[#0f172a] border-y border-white/10 py-6">
        <div className="max-w-6xl mx-auto px-6 grid md:grid-cols-4 gap-6 text-center">

          <div>
            <p className="text-gray-400 text-sm">Duration</p>
            <p className="font-semibold text-lg">
              {course.duration || "10 Hours"}
            </p>
          </div>

          <div>
            <p className="text-gray-400 text-sm">Videos</p>
            <p className="font-semibold text-lg">
              {course.videos || 20}
            </p>
          </div>

          <div>
            <p className="text-gray-400 text-sm">Level</p>
            <p className="font-semibold text-lg">
              {course.level || "Beginner to Advanced"}
            </p>
          </div>

          <div>
            <p className="text-gray-400 text-sm">Rating</p>
            <p className="font-semibold text-lg">
              ⭐ {course.rating || "4.5"}
            </p>
          </div>

        </div>
      </div>

      {/* ================= WHAT YOU'LL LEARN ================= */}
      <section className="py-20 px-6">
        <div className="max-w-5xl mx-auto">

          <h2 className="text-3xl font-bold mb-10">
            What You’ll Learn
          </h2>

          <div className="grid md:grid-cols-2 gap-6 text-gray-300">

            <div className="bg-[#0f172a] p-6 rounded-xl border border-white/10">
              ✔ Master core concepts
            </div>

            <div className="bg-[#0f172a] p-6 rounded-xl border border-white/10">
              ✔ Real-world project building
            </div>

            <div className="bg-[#0f172a] p-6 rounded-xl border border-white/10">
              ✔ Industry best practices
            </div>

            <div className="bg-[#0f172a] p-6 rounded-xl border border-white/10">
              ✔ Interview preparation guidance
            </div>

          </div>

        </div>
      </section>

      {/* ================= CURRICULUM PREVIEW ================= */}
      <section className="py-20 px-6 bg-[#0b1120]">
        <div className="max-w-5xl mx-auto">

          <h2 className="text-3xl font-bold mb-10">
            Course Curriculum
          </h2>

          <div className="space-y-4">

            <div className="bg-[#0f172a] p-5 rounded-lg border border-white/10">
              1. Introduction
            </div>

            <div className="bg-[#0f172a] p-5 rounded-lg border border-white/10">
              2. Core Concepts
            </div>

            <div className="bg-[#0f172a] p-5 rounded-lg border border-white/10">
              3. Advanced Techniques
            </div>

            <div className="bg-[#0f172a] p-5 rounded-lg border border-white/10">
              4. Final Project
            </div>

          </div>

        </div>
      </section>

      {/* ================= CTA SECTION ================= */}
      <section className="py-20 px-6 text-center">
        <h2 className="text-3xl font-bold mb-6">
          Ready to Start Your Journey?
        </h2>

        <button
          onClick={() => navigate("/login")}
          className="bg-indigo-600 hover:bg-indigo-500 px-8 py-4 rounded-full text-lg font-semibold transition shadow-lg"
        >
          Enroll Now →
        </button>
      </section>

    </div>
  );
};

export default CourseDetailsPage;