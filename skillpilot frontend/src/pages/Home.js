import React, { useEffect, useState, useCallback } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  /* ================= FETCH COURSES (With AbortController) ================= */
  useEffect(() => {
    const controller = new AbortController();

    const fetchCourses = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/courses", {
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Network response was not ok");

        const data = await res.json();
        setCourses(data);
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Failed to fetch courses:", err);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchCourses();
    return () => controller.abort();
  }, []);

  /* ================= PARALLAX & SCROLL EFFECTS ================= */
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 800], [0, 200]);
  const heroOpacity = useTransform(scrollY, [0, 400], [1, 0]);

  /* ================= ANIMATION VARIANTS (SkillPilot Style) ================= */
  const sentence = {
    hidden: { opacity: 1 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06 },
    },
  };

  const letter = {
    hidden: { opacity: 0, y: 25, filter: "blur(10px)" },
    visible: {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      transition: { type: "spring", damping: 12, stiffness: 100 },
    },
  };

  /* ================= COURSE IMAGE HELPER ================= */
  const getCourseBackground = useCallback((title = "") => {
    const t = title.toLowerCase();
    const mapping = {
      react: "/course-bg/react.jpg",
      python: "/course-bg/python.jpg",
      aws: "/course-bg/aws.jpg",
      data: "/course-bg/data.jpg",
      sql: "/course-bg/sql.jpg",
      network: "/course-bg/network.jpg",
      flutter: "/course-bg/flutter.jpg",
      cloud: "/course-bg/cloud.jpg",
    };

    const match = Object.keys(mapping).find((key) => t.includes(key));
    return match ? mapping[match] : "/course-bg/default.jpg";
  }, []);

  return (
    <div className="relative min-h-screen text-white bg-[#020617] overflow-x-hidden">
      
      {/* ================= GLOBAL BACKGROUND (Fixed) ================= */}
      <div className="fixed inset-0 -z-30">
        {/* CSS Grid Overlay (Ensures background visibility) */}
        <div 
          className="absolute inset-0 opacity-[0.15]" 
          style={{ 
            backgroundImage: `linear-gradient(#1e293b 1px, transparent 1px), linear-gradient(90deg, #1e293b 1px, transparent 1px)`, 
            backgroundSize: '45px 45px' 
          }}
        />
        
        {/* Animated Glow Effects */}
        <motion.div style={{ y: y1 }} className="absolute inset-0">
          <div className="absolute top-[-5%] left-[-5%] w-[60%] h-[60%] rounded-full bg-indigo-900/20 blur-[120px]" />
          <div className="absolute bottom-[-5%] right-[-5%] w-[60%] h-[60%] rounded-full bg-cyan-900/20 blur-[120px]" />
        </motion.div>
      </div>

      {/* ================= HERO SECTION ================= */}
      <section className="relative h-screen flex flex-col items-center justify-center text-center px-6">
        <motion.div style={{ opacity: heroOpacity }} className="z-10 max-w-6xl">
          
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-bold tracking-widest uppercase">
              ✦ Upskilling & Onboarding Platform for Employees
            </span>
          </motion.div>

          <motion.h1
            variants={sentence}
            initial="hidden"
            animate="visible"
            className="text-6xl md:text-8xl lg:text-[110px] font-black leading-[0.95] tracking-tighter mb-10 italic uppercase select-none"
          >
            {"YOUR CAREER'S".split("").map((char, index) => (
              <motion.span key={`l1-${index}`} variants={letter}>{char}</motion.span>
            ))}
            <br />
            <span className="text-cyan-400">
              {"CO-PILOT".split("").map((char, index) => (
                <motion.span key={`l2-${index}`} variants={letter}>{char}</motion.span>
              ))}
            </span>
            <span className="mx-3"></span>
            {"FOR GROWTH".split("").map((char, index) => (
              <motion.span key={`l3-${index}`} variants={letter}>{char}</motion.span>
            ))}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.2 }}
            className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed"
          >
            Identify skill gaps, learn with curated videos, ace aptitude tests, 
            crush mock interviews, and grow together in a community of learners.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.4 }}
            className="flex flex-col sm:flex-row justify-center gap-5"
          >
            <button
              onClick={() => navigate("/register")}
              className="bg-cyan-500 hover:bg-cyan-400 text-black px-10 py-4 rounded-xl font-bold transition-all transform hover:scale-105 active:scale-95"
            >
              🚀 Start Learning Free
            </button>
            <button
              onClick={() => navigate("/login")}
              className="bg-white/5 border border-white/20 px-10 py-4 rounded-xl font-semibold hover:bg-white/10 transition-all flex items-center gap-2"
            >
              Analyze My Skills →
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* ================= STATS SECTION ================= */}
      <section className="relative z-10 py-20 border-y border-white/5 bg-black/20 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 px-6 text-center">
            {[
              { label: "Employees Upskilled", val: "12K+" },
              { label: "Curated Courses", val: "340+" },
              { label: "Completion Rate", val: "98%" },
              { label: "Partner Companies", val: "50+" },
            ].map((stat, i) => (
              <div key={i} className="group">
                <div className="text-4xl md:text-5xl font-black text-cyan-400 group-hover:scale-110 transition-transform duration-300">{stat.val}</div>
                <div className="text-gray-500 text-xs uppercase tracking-widest mt-2 font-bold">{stat.label}</div>
              </div>
            ))}
        </div>
      </section>

      {/* ================= TRENDING COURSES ================= */}
      <section className="py-32 px-6 relative z-10">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-20 flex items-center justify-center gap-4">
            <span className="w-12 h-[2px] bg-cyan-500/30"></span>
            🔥 Trending Courses
            <span className="w-12 h-[2px] bg-cyan-500/30"></span>
          </h2>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {courses.slice(0, 4).map((course) => (
                <motion.div
                  whileHover={{ y: -12 }}
                  key={course._id}
                  onClick={() => navigate(`/course-details/${course._id}`)}
                  className="cursor-pointer bg-slate-900/40 backdrop-blur-md border border-white/5 rounded-2xl p-6 hover:border-cyan-500/40 transition-all group"
                >
                  <div
                    className="h-44 rounded-xl mb-6 bg-cover bg-center grayscale group-hover:grayscale-0 transition-all duration-500"
                    style={{ backgroundImage: `url(${getCourseBackground(course.title)})` }}
                  />
                  <h3 className="text-xl font-bold mb-3 group-hover:text-cyan-400 transition-colors">
                    {course.title}
                  </h3>
                  <p className="text-gray-400 text-sm mb-6 line-clamp-2 leading-relaxed">
                    {course.description}
                  </p>
                  <div className="flex items-center text-cyan-400 text-xs font-bold uppercase tracking-wider">
                    View Course <span className="ml-2 group-hover:translate-x-2 transition-transform">→</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ================= FEATURES SECTION ================= */}
      <section className="py-32 px-6 relative z-10 bg-black/30">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-20">Why Choose SkillPilot?</h2>
          
          <div className="grid md:grid-cols-3 gap-10">
            {[
              {
                title: "Skill Analysis",
                desc: "Identify skill gaps and receive intelligent career recommendations based on industry trends.",
                icon: "📊"
              },
              {
                title: "Mock Interviews",
                desc: "Practice with real-time AI-powered interview simulations and get instant feedback.",
                icon: "🤖"
              },
              {
                title: "Structured Courses",
                desc: "Follow curated learning paths designed by experts to align with real industry standards.",
                icon: "📚"
              },
            ].map((feature, i) => (
              <div
                key={i}
                className="group p-10 rounded-3xl bg-[#0f172a]/40 border border-white/5 hover:border-cyan-500/20 transition-all hover:bg-[#0f172a]/60"
              >
                <div className="text-4xl mb-6">{feature.icon}</div>
                <h3 className="text-2xl font-bold mb-4 text-cyan-400">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed text-lg">
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= FOOTER SPACER ================= */}
      <footer className="py-10 text-center text-gray-600 text-sm border-t border-white/5">
        © 2026 SkillPilot. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;