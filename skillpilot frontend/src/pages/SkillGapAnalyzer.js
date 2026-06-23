import React, { useEffect, useState } from "react";
import api from "../api";
import { FiCheckCircle, FiPlay, FiSearch, FiTarget, FiZap } from "react-icons/fi";

const SkillGapAnalyzer = () => {

  const [role, setRole] = useState("");
  const [userSkills, setUserSkills] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ================= JOB ROLES ================= */

  const roles = [
    "Frontend Developer",
    "Backend Developer",
    "Full Stack Developer",
    "Data Scientist",
    "AI Engineer"
  ];

  /* ================= FETCH USER PROFILE ================= */

  useEffect(() => {

    const fetchProfile = async () => {

      try {

        const res = await api.get("/api/users/me");

        setUserSkills(res.data.skills || []);

      } catch (err) {

        console.error(err);

      } finally {

        setLoading(false);

      }

    };

    fetchProfile();

  }, []);


  /* ================= ANALYZE SKILLS ================= */

  const analyzeSkills = async () => {

    if (!role) return;

    try {

      const res = await api.get(`/api/skill-gap/analyze/${role}`);

      setResult({
        known: res.data.employeeSkills,
        missing: res.data.missingSkills,
        courses: res.data.recommendedCourses
      });

    } catch (err) {

      console.error("Skill analysis failed", err);

    }

  };


  /* ================= LOADING ================= */

  if (loading) {

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#060b13] text-white">
        <div className="w-12 h-12 border-4 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-400 font-medium animate-pulse">
          Syncing Skill Profile...
        </p>
      </div>
    );

  }


  return (

    <div className="min-h-screen bg-[#060b13] text-slate-200 selection:bg-cyan-500/30">

      {/* ================= BACKGROUND EFFECT ================= */}

      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">

        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-cyan-500/10 blur-[120px] rounded-full"></div>

        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>

      </div>


      <div className="relative z-10 max-w-7xl mx-auto px-6 py-12 lg:py-20">

        <div className="grid lg:grid-cols-2 gap-16 items-center">


          {/* ================= LEFT SIDE ================= */}

          <div className="space-y-8">

            <div>

              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-bold uppercase tracking-widest mb-6">

                <FiZap className="animate-pulse" /> Intelligence Engine

              </div>

              <h1 className="text-5xl lg:text-7xl font-black text-white leading-[1.1] mb-6 tracking-tight">

                Bridge the <br />

                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">

                  Skill Gap.

                </span>

              </h1>

              <p className="text-lg text-slate-400 leading-relaxed max-w-lg">

                Our AI maps your current expertise against industry benchmarks

                to illuminate your unique path to mastery.

              </p>

            </div>


            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              {[
                { icon: <FiTarget />, text: "Role-based benchmarks" },
                { icon: <FiCheckCircle />, text: "Personalized gap analysis" },
                { icon: <FiPlay />, text: "Curated learning paths" },
                { icon: <FiZap />, text: "AI-powered growth" },
              ].map((item, i) => (

                <div key={i} className="flex items-center gap-3 text-slate-300 font-medium">

                  <span className="text-cyan-500">{item.icon}</span>

                  {item.text}

                </div>

              ))}

            </div>

          </div>


          {/* ================= RIGHT SIDE ================= */}

          <div className="relative group">

            <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>


            <div className="relative bg-[#0f172a] border border-slate-800 rounded-3xl p-8 shadow-2xl">

              <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-6 flex items-center gap-2">

                <FiSearch /> Analysis Console

              </h3>


              {/* ================= ROLE SELECT ================= */}

              <div className="flex flex-col sm:flex-row gap-4 mb-8">

                <select
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    setResult(null);
                  }}
                  className="flex-1 bg-[#060b13] border border-slate-700 rounded-xl px-4 py-4 text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 appearance-none cursor-pointer hover:border-slate-500 transition-all"
                >

                  <option value="">Select Target Role</option>

                  {roles.map((r) => (

                    <option key={r} value={r}>{r}</option>

                  ))}

                </select>


                <button
                  onClick={analyzeSkills}
                  disabled={!role}
                  className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg shadow-cyan-900/20 active:scale-95"
                >

                  Analyze Path

                </button>

              </div>


              {/* ================= RESULT ================= */}

              <div className="min-h-[300px] border-t border-slate-800/50 pt-8">

                {result ? (

                  <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">

                    <div className="flex justify-between items-end mb-6">

                      <h2 className="text-2xl font-bold text-white">

                        Roadmap for <span className="text-cyan-400">{role}</span>

                      </h2>

                      <span className="text-xs text-slate-500 font-mono">

                        {result.missing.length} Gaps Found

                      </span>

                    </div>


                    {result.missing.length === 0 ? (

                      <div className="p-8 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 text-center">

                        <div className="text-4xl mb-4">🏆</div>

                        <h4 className="text-emerald-400 font-bold text-lg">

                          Requirements Met

                        </h4>

                        <p className="text-slate-500 text-sm">

                          Your current skill profile matches 100% of this role.

                        </p>

                      </div>

                    ) : (

                      <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">

                        {result.missing.map((skill) => (

                          <div
                            key={skill}
                            className="group/item p-5 bg-[#060b13]/50 border border-slate-800 rounded-2xl flex justify-between items-center hover:bg-slate-800/50 transition-all hover:border-slate-700"
                          >

                            <div className="max-w-[70%]">

                              <p className="font-bold text-slate-200 group-hover/item:text-cyan-400 transition-colors">

                                {skill}

                              </p>

                              <p className="text-slate-500 text-xs mt-1 leading-relaxed">

                                Learn this skill to meet role requirements.

                              </p>

                            </div>


                            <button
                              onClick={() => {

                                const course = result.courses?.find(c =>
                                  c.skills.includes(skill)
                                );

                                if (course) {

                                  window.location.href = `/course/${course._id}`;

                                }

                              }}
                              className="flex items-center gap-2 bg-slate-800 hover:bg-cyan-600 text-white p-3 rounded-xl transition-all shadow-md"
                            >

                              <FiPlay size={14} fill="currentColor" />

                              <span className="hidden sm:inline text-xs font-bold uppercase tracking-widest">

                                Learn

                              </span>

                            </button>

                          </div>

                        ))}

                      </div>

                    )}

                  </div>

                ) : (

                  <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-40">

                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-700 flex items-center justify-center mb-4">

                      <FiSearch size={24} />

                    </div>

                    <p className="text-slate-400 font-medium italic">

                      Select a role above to generate <br />

                      your personalized roadmap

                    </p>

                  </div>

                )}

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

};

export default SkillGapAnalyzer;