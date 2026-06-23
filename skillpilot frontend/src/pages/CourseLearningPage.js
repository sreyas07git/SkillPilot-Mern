import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../api";
import { toast } from "react-toastify";
import ReactPlayer from "react-player";
import Confetti from "react-confetti";

import {
  FiChevronLeft,
  FiCheckCircle,
  FiPlayCircle,
  FiFileText,
  FiAward,
  FiEdit3
} from "react-icons/fi";

const CourseLearningPage = () => {

  const { id } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showConfetti, setShowConfetti] = useState(false);
  const [savedTime, setSavedTime] = useState(0);

  const playerRef = useRef(null);

  /* ================= FETCH COURSE ================= */

  useEffect(() => {

    const fetchCourse = async () => {

      try {

        const res = await api.get(`/api/courses/${id}`);

        setCourse(res.data);

        if (res.data.lessons?.length) {
          setActiveLesson(res.data.lessons[0]);
        }

      } catch {
        toast.error("Failed to load course");
      } finally {
        setLoading(false);
      }

    };

    fetchCourse();

  }, [id]);

  /* ================= FETCH PROGRESS ================= */

  const fetchProgress = async () => {

    try {
      const res = await api.get(`/api/progress/${id}`);
      setProgress(res.data);
    } catch {
      setProgress(null);
    }

  };

  useEffect(() => {
    fetchProgress();
  }, [id]);

  /* ================= LOAD SAVED TIME ================= */

  useEffect(() => {

    if (!activeLesson) return;

    const time = localStorage.getItem(
      `lesson-progress-${id}-${activeLesson.title}`
    );

    if (time) {
      setSavedTime(parseFloat(time));
    }

  }, [id, activeLesson]);

  /* ================= LESSON CLICK ================= */

  const handleLessonClick = (lesson) => {
    setActiveLesson(lesson);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  /* ================= UPDATE PROGRESS ================= */

  const updateProgress = async () => {

    if (progress?.status === "completed") return;

    try {

      const index = course.lessons.findIndex(
        l => l.title === activeLesson.title
      );

      const res = await api.put("/api/progress/update", {

        courseId: course._id,
        completedLessons: index + 1,
        totalLessons: course.lessons.length

      });

      setProgress(res.data.progress);

      if (res.data.progress.status === "completed") {

        setShowConfetti(true);

        await api.post(`/api/courses/complete/${course._id}`);

        toast.success("🎉 Course completed!");

      }

    } catch {

      toast.error("Failed to update progress");

    }

  };

  const percent = progress?.progressPercent || 0;
  const completed = progress?.status === "completed";
  const quizPassed = progress?.quizPassed === true;

  /* ================= LOADING ================= */

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b1220]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-cyan-500"></div>
      </div>
    );

  if (!course)
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b1220] text-white">
        Course not found
      </div>
    );

  return (

    <div className="min-h-screen bg-[#0b1220] text-slate-200 flex overflow-hidden">

      {showConfetti && <Confetti />}

      {/* ================= SIDEBAR ================= */}

      <aside className="w-80 bg-[#0f172a] border-r border-slate-800 flex flex-col h-screen">

        <div className="p-6 border-b border-slate-800">

          <button
            onClick={() => navigate(-1)}
            className="flex items-center text-slate-400 hover:text-cyan-400 mb-4"
          >
            <FiChevronLeft className="mr-1" /> Back to Library
          </button>

          <h1 className="text-lg font-bold text-white uppercase">
            {course.title}
          </h1>

          <div className="mt-4">

            <div className="flex justify-between text-xs mb-1">
              <span>Your Progress</span>
              <span className="text-cyan-400">{percent}%</span>
            </div>

            <div className="h-1.5 bg-slate-800 rounded-full">
              <div
                className="h-full bg-cyan-500 rounded-full"
                style={{ width: `${percent}%` }}
              />
            </div>

          </div>

        </div>

        {/* LESSON LIST */}

        <div className="flex-1 overflow-y-auto p-4 space-y-2">

          <h2 className="text-xs uppercase text-slate-500 mb-3">
            Course Curriculum
          </h2>

          {course.lessons.map((lesson, i) => {

            const isActive = activeLesson?.title === lesson.title;

            const isCompleted =
              percent >= ((i + 1) / course.lessons.length) * 100;

            return (

              <button
                key={i}
                onClick={() => handleLessonClick(lesson)}
                className={`w-full text-left p-3 rounded-lg flex items-center gap-3
                ${isActive
                    ? "bg-cyan-500/10 border border-cyan-500/30"
                    : "hover:bg-slate-800"
                  }`}
              >

                {isCompleted
                  ? <FiCheckCircle className="text-green-400" />
                  : <FiPlayCircle className="text-slate-500" />}

                <span className="text-sm">{lesson.title}</span>

              </button>

            );

          })}

        </div>

        {/* FOOTER */}

        <div className="p-4 border-t border-slate-800">

          {completed && !quizPassed && (

            <Link
              to={`/quiz/${course._id}`}
              className="block text-center bg-indigo-600 hover:bg-indigo-500 py-2 rounded-lg font-semibold"
            >
              <FiEdit3 className="inline mr-2" />
              Take Final Quiz
            </Link>

          )}

          {completed && quizPassed && (

            <button
              onClick={() => navigate(`/certificate/${course._id}`)}
              className="w-full bg-emerald-600 hover:bg-emerald-500 py-2 rounded-lg font-semibold"
            >
              <FiAward className="inline mr-2" />
              Claim Certificate
            </button>

          )}

        </div>

      </aside>

      {/* ================= MAIN CONTENT ================= */}

      <main className="flex-1 overflow-y-auto">

        {activeLesson && (

          <div className="max-w-6xl mx-auto p-8">

            <h2 className="text-3xl font-bold mb-6">
              {activeLesson.title}
            </h2>

            {activeLesson.videoUrl && (

              <div className="relative w-full pt-[56.25%] rounded-2xl overflow-hidden border border-slate-800 bg-black shadow-2xl">

                <div className="absolute top-0 left-0 w-full h-full">

                  <ReactPlayer
                    ref={playerRef}
                    url={activeLesson.videoUrl}
                    controls
                    width="100%"
                    height="100%"

                    onReady={() => {

                      if (playerRef.current && savedTime > 0) {
                        playerRef.current.seekTo(savedTime, "seconds");
                      }

                    }}

                    onProgress={(state) => {

                      localStorage.setItem(
                        `lesson-progress-${id}-${activeLesson.title}`,
                        state.playedSeconds
                      );

                    }}

                    onEnded={() => {

                      updateProgress();

                      const index = course.lessons.findIndex(
                        l => l.title === activeLesson.title
                      );

                      if (index < course.lessons.length - 1) {

                        const nextLesson = course.lessons[index + 1];
                        setActiveLesson(nextLesson);

                        window.scrollTo({ top: 0, behavior: "smooth" });

                      }

                    }}
                  />

                </div>

              </div>

            )}

          </div>

        )}

      </main>

    </div>

  );

};

export default CourseLearningPage;