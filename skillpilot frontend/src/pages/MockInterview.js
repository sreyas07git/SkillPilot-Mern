import React, { useState, useRef, useEffect } from "react";
import { toast } from "react-toastify";
import api from "../api";
import { FiMic, FiSquare, FiChevronRight, FiClock, FiTerminal, FiVolume2 } from "react-icons/fi";

/* 🔊 Speak Question */
const speakQuestion = (text) => {
  if (!text) return;
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = "en-US";
  speech.rate = 0.9;
  speech.pitch = 1.1;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(speech);
};

const MockInterview = () => {
  /* ================= STATES (ALL ORIGINAL PRESERVED) ================= */
  const [interviewType, setInterviewType] = useState("");
  const [role, setRole] = useState("");
  const [experience, setExperience] = useState("");
  const [started, setStarted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [recording, setRecording] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  const [timeLeft, setTimeLeft] = useState(60);
  const [audioHistory, setAudioHistory] = useState([]);
  const [saved, setSaved] = useState(false);

  const mediaRecorderRef = useRef(null);
  const audioChunks = useRef(null);
  const audioRef = useRef(null); // Restored audioRef

  /* ================= SPEAK ================= */
  useEffect(() => {
    if (started && questions.length > 0) {
      speakQuestion(questions[currentQ]?.question);
    }
  }, [currentQ, started, questions]);

  /* ================= TIMER ================= */
  useEffect(() => {
    if (!recording) return;
    if (timeLeft === 0) {
      stopRecording();
      return;
    }
    const timer = setTimeout(() => {
      setTimeLeft((t) => t - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [recording, timeLeft]);

  /* ================= LOAD QUESTIONS ================= */
  useEffect(() => {
    if (!started) return;
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res = await api.get(
          `/api/interview?type=${interviewType}&role=${role}&experience=${experience}`
        );
        setQuestions(res.data);
        if (res.data.length === 0) {
          toast.error("No questions found for this configuration");
        }
      } catch {
        toast.error("Failed to load questions");
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [started, interviewType, role, experience]);

  /* ================= SAVE RESULT (FULL ORIGINAL LOGIC) ================= */
  const saveResult = async () => {
  if (saved) return;

  try {
    const total = questions.length;
    const answered = audioHistory.length;
    const skipped = total - answered;

    let score = 0;
    if (total > 0) {
    score = Math.round((answered / total) * 100);
  }

  if(answered === 0) score = 0;
  else if (answered === 1) score = 20;
  else if (answered === 2) score = 40;
  else if (answered === 3) score = 60;
  else if (answered === 4) score = 80;
  else if (answered >= total) score = 100;

    // 🎯 If no answers at all
    if (answered === 0) {
      await api.post("/api/interview/save", {
        type: interviewType,
        role,
        experience,
        totalQuestions: total,
        answered: 0,
        skipped: total,
        score: 0,
        status: "Poor",
        strengths: "No response provided",
        weaknesses: "You did not attempt the interview",
        suggestion: "Try again and answer all questions clearly.",
      });

      setSaved(true);
      return;
    }

    // Experience bonus (your original logic)
    if (experience === "mid") score += 3;
    if (experience === "senior") score += 5;

    if (score > 100) score = 100;
    if (score < 0) score = 0;

    // 🎯 Dynamic feedback (VERY IMPORTANT)
    let status = "Poor";
    let strengths = "";
    let weaknesses = "";
    let suggestion = "";

    if (score >= 85) {
      status = "Excellent";
      strengths = "Strong communication and consistent answers.";
      weaknesses = "Minor improvements possible.";
      suggestion = "Keep practicing for advanced roles.";
    } else if (score >= 65) {
      status = "Good";
      strengths = "Good attempt and decent responses.";
      weaknesses = "Some answers lacked depth.";
      suggestion = "Work on detailed explanations.";
    } else if (score >= 40) {
      status = "Average";
      strengths = "Basic understanding shown.";
      weaknesses = "Many answers incomplete or unclear.";
      suggestion = "Practice more mock interviews.";
    } else {
      status = "Poor";
      strengths = "Attempted some questions.";
      weaknesses = "Low response quality or skipped questions.";
      suggestion = "Focus on fundamentals and retry.";
    }

    await api.post("/api/interview/save", {
      type: interviewType,
      role,
      experience,
      totalQuestions: total,
      answered,
      skipped,
      score,
      status,
      strengths,
      weaknesses,
      suggestion,
    });

    setSaved(true);
    toast.success("📊 Interview result saved!");

  } catch {
    toast.error("Failed to save interview result");
  }
};

  /* ================= RECORDING ================= */
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunks.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunks.current.push(e.data);
      };

      recorder.onstop = () => {
  const blob = new Blob(audioChunks.current, { type: recorder.mimeType });

  const url = URL.createObjectURL(blob);

  const audio = new Audio(url);

  audio.onloadedmetadata = () => {
    const duration = audio.duration;

    // 🔥 STRONG VALIDATION
    if (blob.size < 20000 || duration < 2) {
      toast.error("No proper answer detected. Please speak clearly.");

      setAudioURL(null);
      audioChunks.current = [];
      return;
    }

    setAudioURL(url);

    // ✅ Only valid answers stored
    setAudioHistory((prev) => [...prev, url]);

    audioChunks.current = [];
  };
};

      recorder.start();
      setTimeLeft(60);
      setRecording(true);
      toast.success("🎤 Studio mic active");
    } catch {
      toast.error("Microphone access denied");
    }
  };

  const stopRecording = () => {
    if (!mediaRecorderRef.current) return;
    mediaRecorderRef.current.stop();
    mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    setRecording(false);
    toast.info("⏹ Recording captured");
  };

  /* ================= NEXT ================= */
  const nextQuestion = () => {
  if (recording) {
    stopRecording();
    toast.info("Stop recording before moving next");
    return;
  }

  // ❗ Prevent skipping without answer
  if (!audioURL) {
    toast.error("Please record your answer before proceeding.");
    return;
  }

  if (currentQ < questions.length - 1) {
    setCurrentQ((q) => q + 1);
    setAudioURL(null);
  } else {
    saveResult();
    toast.success("🎉 Session Completed!");
    setTimeout(() => {
      window.location.href = "/employee/interview-report";
    }, 1500);
  }
};

  const startInterview = () => {
    setStarted(true);
    setCurrentQ(0);
    setAudioHistory([]);
    setAudioURL(null);
    setSaved(false);
  };

  const progress = ((currentQ + 1) / questions.length) * 100 || 0;

  return (
    <div className="min-h-screen bg-[#060b13] text-slate-200 p-6 lg:p-12">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER */}
        {!started && (
          <header className="text-center mb-16 animate-in fade-in slide-in-from-top-4 duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-6">
              <FiTerminal className="animate-pulse" /> Live Session Engine
            </div>
            <h1 className="text-5xl lg:text-6xl font-black text-white tracking-tight mb-4">
              AI Interview <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Studio</span>
            </h1>
          </header>
        )}

        {/* SETUP PANEL (Original Logic + Studio Design) */}
        {!started && (
          <div className="max-w-2xl mx-auto bg-[#0f172a] border border-slate-800 rounded-[2.5rem] p-10 lg:p-14 shadow-2xl relative overflow-hidden group">
            <h2 className="text-3xl font-bold text-white mb-8">Initialize Parameters</h2>
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <select value={interviewType} onChange={(e) => setInterviewType(e.target.value)} className="w-full bg-[#060b13] border border-slate-700 p-4 rounded-2xl text-white outline-none">
                  <option value="">Select Type</option>
                  <option value="technical">Technical Interview</option>
                  <option value="hr">HR / Behavioral</option>
                  <option value="system">System Design</option>
                  <option value="rapid">Rapid Fire</option>
                </select>
                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full bg-[#060b13] border border-slate-700 p-4 rounded-2xl text-white outline-none">
                  <option value="">Select Role</option>
                  <option value="frontend">Frontend Developer</option>
                  <option value="backend">Backend Developer</option>
                  <option value="datascience">Data Science</option>
                  <option value="devops">DevOps</option>
                  <option value="mobile">Mobile Developer</option>
                </select>
              </div>
              <select value={experience} onChange={(e) => setExperience(e.target.value)} className="w-full bg-[#060b13] border border-slate-700 p-4 rounded-2xl text-white outline-none">
                <option value="">Select Experience</option>
                <option value="fresher">Fresher (0–1 yr)</option>
                <option value="junior">Junior (1–3 yr)</option>
                <option value="mid">Mid-Level (3–5 yr)</option>
                <option value="senior">Senior (5+ yr)</option>
              </select>
              <button onClick={startInterview} disabled={!interviewType || !role || !experience} className="w-full py-5 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-black rounded-2xl shadow-xl disabled:opacity-30">
                START INTERVIEW →
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="text-center text-cyan-400 py-20 animate-pulse font-bold tracking-widest">
            PREPARING AI SCENARIOS...
          </div>
        )}

        {/* INTERVIEW PANEL (Full Original Logic Integration) */}
        {started && !loading && questions.length > 0 && (
          <div className="max-w-4xl mx-auto space-y-8 animate-in zoom-in duration-500">
            
            {/* PROGRESS SECTION */}
            <div className="bg-[#0f172a] border border-slate-800 p-6 rounded-3xl shadow-xl flex items-center gap-6">
                <div className="flex-1">
                    <div className="flex justify-between text-xs font-black text-slate-500 uppercase mb-2">
                        <span>Question {currentQ + 1} of {questions.length}</span>
                        <span className="text-cyan-400">{Math.round(progress)}%</span>
                    </div>
                    <div className="h-2 bg-slate-900 rounded-full overflow-hidden">
                        <div style={{ width: `${progress}%` }} className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-1000" />
                    </div>
                </div>
            </div>

            {/* QUESTION DISPLAY */}
            <div className="bg-[#0f172a] border border-slate-800 rounded-[3rem] p-12 lg:p-16 shadow-2xl relative min-h-[400px] flex flex-col justify-center text-center">
              <div className="absolute top-8 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-rose-500 font-mono font-bold text-sm">
                 <FiClock className={recording ? "animate-spin" : ""} /> 00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}
              </div>

              <h2 className="text-3xl lg:text-4xl font-bold text-white leading-tight mb-8">
                {questions[currentQ]?.question}
              </h2>

              {/* RECORDING VISUALIZER */}
              {recording && (
                <div className="flex justify-center gap-1.5 h-10 items-center">
                    {[1,2,3,4,3,2,1,2,3,4,3].map((h, i) => (
                        <div key={i} className="w-1.5 bg-cyan-500 rounded-full animate-wave" style={{height: `${h*20}%`, animationDelay: `${i*0.1}s`}}></div>
                    ))}
                </div>
              )}

              {/* AUDIO REVIEW (Restored) */}
              {audioURL && !recording && (
                <div className="mt-6 p-4 bg-[#060b13] rounded-2xl border border-slate-700 inline-flex items-center gap-4 animate-in fade-in">
                  <FiVolume2 className="text-cyan-400" />
                  <audio ref={audioRef} src={audioURL} controls className="h-8 w-64 custom-audio" />
                </div>
              )}
            </div>

            {/* CONTROLS (Full Logic Preserved) */}
            <div className="flex flex-col sm:flex-row justify-center gap-6">
              {!recording ? (
                <button onClick={startRecording} className="px-12 py-5 bg-white text-black font-black rounded-2xl shadow-xl hover:scale-105 transition-all flex items-center gap-3">
                  <FiMic size={20} /> {audioURL ? "RE-RECORD" : "START RECORDING"}
                </button>
              ) : (
                <button onClick={stopRecording} className="px-12 py-5 bg-rose-600 text-white font-black rounded-2xl shadow-xl animate-pulse flex items-center gap-3">
                  <FiSquare size={20} /> STOP CAPTURE
                </button>
              )}

              <button onClick={nextQuestion} className="px-12 py-5 bg-cyan-500 text-black font-black rounded-2xl hover:scale-105 transition-all flex items-center gap-3">
                {currentQ < questions.length - 1 ? "NEXT QUESTION" : "FINISH SESSION"} <FiChevronRight />
              </button>
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes wave { 0%, 100% { transform: scaleY(0.5); } 50% { transform: scaleY(1.5); } }
        .animate-wave { animation: wave 1s ease-in-out infinite; }
        .custom-audio::-webkit-media-controls-panel { background-color: #060b13; }
        .custom-audio::-webkit-media-controls-current-time-display { color: white; }
      `}</style>
    </div>
  );
};

export default MockInterview;