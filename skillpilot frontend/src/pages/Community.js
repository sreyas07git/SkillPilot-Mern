import React, { useEffect, useState, useRef, useCallback } from "react";
import api from "../api";
import { toast, ToastContainer } from "react-toastify";
import {
  FiHash, FiUsers, FiSend, FiMessageSquare,
  FiLoader, FiLogOut, FiAtSign, FiCircle
} from "react-icons/fi";

const Community = () => {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [posts, setPosts] = useState([]);
  const [newPost, setNewPost] = useState("");
  const [members, setMembers] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [isSwitching, setIsSwitching] = useState(false);

  const chatEndRef = useRef(null);
  const currentUser = localStorage.getItem("userName");

  /* ================= UTILS ================= */
  const getGradient = (name = "") => {
    const colors = [
      "from-cyan-400 to-blue-600",
      "from-purple-500 to-indigo-600",
      "from-emerald-400 to-teal-600",
      "from-orange-400 to-pink-600",
      "from-blue-400 to-violet-600"
    ];
    const index = name.length > 0 ? name.charCodeAt(0) % colors.length : 0;
    return colors[index];
  };

  const formatDateLabel = (date) => {
    const messageDate = new Date(date);
    const today = new Date();
    if (messageDate.toDateString() === today.toDateString()) return "Today";
    return messageDate.toLocaleDateString([], { month: "long", day: "numeric" });
  };

  /* ================= API ================= */
  const fetchRooms = async () => {
    try {
      const res = await api.get("/api/community/rooms");
      setRooms(res.data);
      if (res.data.length > 0 && !selectedRoom) handleRoomChange(res.data[0]);
    } catch {
      toast.error("Systems Offline: Failed to synchronize channels");
    }
  };

  const fetchPosts = useCallback(async (roomId) => {
    try {
      const res = await api.get(`/api/community/posts/${roomId}`);
      setPosts(res.data);
    } catch {
      console.error("Link Failure: Message fetch interrupted");
    }
  }, []);

  const fetchMembers = useCallback(async (roomId) => {
    try {
      const res = await api.get(`/api/community/rooms/${roomId}/members`);
      setMembers(res.data || []);
    } catch {
      setMembers([]);
    }
  }, []);

  const handleRoomChange = useCallback(async (room) => {
    if (selectedRoom?._id === room._id) return;
    setIsSwitching(true);
    setLoadingPosts(true);
    setSelectedRoom(room);
    try {
      await api.put(`/api/community/rooms/${room._id}/join`);
      await Promise.all([fetchPosts(room._id), fetchMembers(room._id)]);
    } catch {
      toast.error("Access Denied: Could not join channel");
    } finally {
      setIsSwitching(false);
      setLoadingPosts(false);
    }
  }, [selectedRoom, fetchPosts, fetchMembers]);

  const handleSend = async () => {
    if (!newPost.trim() || !selectedRoom) return;
    const temp = newPost;
    setNewPost("");
    try {
      await api.post("/api/community/posts", { roomId: selectedRoom._id, content: temp });
      fetchPosts(selectedRoom._id);
    } catch {
      setNewPost(temp);
      toast.error("Transmission Failed");
    }
  };

  /* ================= EFFECTS ================= */
  useEffect(() => { fetchRooms(); }, []);
  useEffect(() => {
    if (selectedRoom && !isSwitching) {
      const interval = setInterval(() => fetchPosts(selectedRoom._id), 5000);
      return () => clearInterval(interval);
    }
  }, [selectedRoom, fetchPosts, isSwitching]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [posts]);

  return (
    <div className="flex h-[calc(100vh-64px)] bg-[#060b13] text-slate-200 overflow-hidden font-sans">
      <ToastContainer theme="dark" />

      {/* CHANNEL SIDEBAR */}
      <aside className="w-20 md:w-72 bg-[#0b1220]/50 border-r border-white/5 flex flex-col">
        <div className="p-6">
          <div className="flex items-center justify-between mb-8 px-2">
            <h3 className="hidden md:block text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
              Channels
            </h3>
            <FiCircle className="text-cyan-500 animate-pulse" size={12} />
          </div>

          <nav className="space-y-1.5">
            {rooms.map((room) => (
              <button
                key={room._id}
                disabled={isSwitching}
                onClick={() => handleRoomChange(room)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 group ${
                  selectedRoom?._id === room._id
                    ? "bg-cyan-500/10 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.1)] border border-cyan-500/20"
                    : "text-slate-500 hover:bg-white/5 hover:text-slate-200"
                }`}
              >
                <FiHash className={selectedRoom?._id === room._id ? "text-cyan-400" : "text-slate-600 group-hover:text-slate-400"} />
                <span className="hidden md:block text-sm font-bold tracking-tight">
                  {room.name}
                </span>
                {room.membersCount && (
                  <span className="hidden md:block ml-auto text-[10px] font-mono opacity-40">
                    {room.membersCount}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      {/* CHAT INTERFACE */}
      <main className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-[#060b13] to-[#0a0f18] relative">
        {!selectedRoom ? (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4">
            <div className="p-8 bg-slate-900/50 rounded-[3rem] border border-white/5 animate-pulse">
              <FiMessageSquare size={48} className="text-slate-700" />
            </div>
            <p className="font-black text-[10px] uppercase tracking-[0.3em] text-slate-600">
              Initialize Connection
            </p>
          </div>
        ) : (
          <>
            {/* CHAT HEADER */}
            <header className="h-20 flex justify-between items-center px-8 border-b border-white/5 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/20">
                    <FiHash className="text-cyan-400 text-xl" />
                </div>
                <div>
                  <h2 className="text-sm font-black uppercase tracking-widest text-white">
                    {selectedRoom.name}
                  </h2>
                  <p className="text-[10px] text-slate-500 font-bold uppercase flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981]" />
                    {members.length} Pilots Online
                  </p>
                </div>
              </div>

              <button
                onClick={() => {}} // Leave room logic
                className="p-3 text-slate-500 hover:text-red-400 transition-colors rounded-xl hover:bg-red-400/5"
              >
                <FiLogOut size={20} />
              </button>
            </header>

            {/* MESSAGES FEED */}
            <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar">
              {loadingPosts ? (
                <div className="flex flex-col items-center py-20 gap-4">
                  <FiLoader className="animate-spin text-cyan-500" size={32} />
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Syncing Feed</span>
                </div>
              ) : (
                posts.map((post, index) => {
                  const isYou = post.user?.name === currentUser;
                  const prev = posts[index - 1];
                  const showDate = !prev || new Date(prev.createdAt).toDateString() !== new Date(post.createdAt).toDateString();

                  return (
                    <div key={post._id}>
                      {showDate && (
                        <div className="flex items-center gap-4 my-8">
                          <div className="h-[1px] flex-1 bg-white/5" />
                          <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">{formatDateLabel(post.createdAt)}</span>
                          <div className="h-[1px] flex-1 bg-white/5" />
                        </div>
                      )}

                      <div className={`flex items-start gap-4 ${isYou ? "flex-row-reverse" : "flex-row"}`}>
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${getGradient(post.user?.name)} flex items-center justify-center text-[10px] font-black text-white shadow-lg`}>
                          {post.user?.name?.charAt(0)}
                        </div>
                        
                        <div className={`max-w-[70%] space-y-1 ${isYou ? "items-end" : "items-start"}`}>
                          <div className={`flex items-center gap-2 mb-1 ${isYou ? "flex-row-reverse" : "flex-row"}`}>
                            <span className="text-[11px] font-black text-white/80">{post.user?.name}</span>
                            <span className="text-[9px] font-mono text-slate-600">{new Date(post.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                          
                          <div className={`px-5 py-3.5 rounded-[1.5rem] text-sm leading-relaxed shadow-sm ${
                            isYou 
                              ? "bg-cyan-500 text-black font-medium rounded-tr-none" 
                              : "bg-[#111827] border border-white/5 text-slate-300 rounded-tl-none"
                          }`}>
                            {post.content}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* INPUT AREA */}
            <div className="p-6 bg-gradient-to-t from-[#060b13] to-transparent">
              <div className="max-w-4xl mx-auto flex items-end gap-3 bg-[#0f172a] border border-white/5 p-2 rounded-[2rem] shadow-2xl focus-within:border-cyan-500/50 transition-all">
                <div className="p-3 text-slate-600">
                  <FiAtSign size={20} />
                </div>
                <textarea
                  rows="1"
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())}
                  placeholder={`Broadcast to #${selectedRoom.name}`}
                  className="flex-1 bg-transparent border-none text-sm text-white py-3 outline-none resize-none placeholder:text-slate-700 font-medium"
                />
                <button
                  onClick={handleSend}
                  disabled={!newPost.trim()}
                  className="h-11 w-11 flex items-center justify-center bg-white hover:bg-cyan-400 text-black rounded-full transition-all active:scale-90 disabled:opacity-20"
                >
                  <FiSend size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </main>

      {/* MEMBER SIDEBAR */}
      {selectedRoom && (
        <aside className="hidden lg:flex w-72 bg-[#0b1220]/50 border-l border-white/5 flex-col">
          <div className="p-8">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-8 flex items-center gap-2">
              <FiUsers size={14} className="text-cyan-500" /> Crew — {members.length}
            </h3>

            <div className="space-y-6">
              {members.map((m) => (
                <div key={m._id} className="flex items-center gap-4 group cursor-default">
                  <div className="relative">
                    <div className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${getGradient(m.name)} flex items-center justify-center text-xs font-black text-white shadow-lg group-hover:scale-110 transition-transform`}>
                      {m.name.charAt(0)}
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#0b1220] rounded-full flex items-center justify-center">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_5px_#10b981]" />
                    </div>
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-200 truncate group-hover:text-cyan-400 transition-colors">
                      {m.name}
                    </p>
                    <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mt-0.5">
                      {m.role === "admin" ? "Curator" : "Pilot"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>
      )}
    </div>
  );
};

export default Community;