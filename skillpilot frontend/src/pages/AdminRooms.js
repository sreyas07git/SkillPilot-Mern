import React, { useEffect, useState } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";
import {
  MessageSquare,
  Plus,
  Trash2,
  Calendar,
  Hash,
  Info,
  Layers
} from "lucide-react";
import { toast, ToastContainer } from "react-toastify";

const AdminRooms = () => {
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  /* ================= FETCH ROOMS ================= */

  const fetchRooms = async () => {
    try {
      const res = await api.get("/api/community/rooms");
      setRooms(res.data || []);
    } catch {
      toast.error("Failed to load community rooms");
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  /* ================= CREATE ROOM ================= */

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error("Room name is required");
      return;
    }

    try {
      setLoading(true);
      await api.post("/api/community/rooms", {
        name,
        description,
      });

      toast.success("New community room activated");
      setName("");
      setDescription("");
      fetchRooms();
    } catch (err) {
      toast.error(err.response?.data?.message || "Room creation failed");
    } finally {
      setLoading(false);
    }
  };

  /* ================= DELETE ROOM ================= */

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure? This will delete all messages in this room.")) return;
    
    try {
      await api.delete(`/api/community/rooms/${id}`);
      toast.success("Room removed");
      fetchRooms();
    } catch (err) {
      toast.error("Failed to delete room");
    }
  };

  return (
    <div className="flex min-h-screen bg-[#0b1220] text-white">
      <ToastContainer theme="dark" />

      <main className="flex-1 p-8 space-y-10 max-w-6xl mx-auto">
        <header>
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
            Community Management
          </h1>
          <p className="text-gray-400 mt-1 text-sm">Create and moderate discussion channels for SkillPilot members.</p>
        </header>

        {/* CREATE ROOM SECTION */}
        <section className="bg-[#111827] border border-gray-800 rounded-2xl p-8 shadow-xl">
          <div className="flex items-center gap-2 mb-6 text-cyan-400 font-semibold uppercase tracking-widest text-xs">
            <Plus size={16} /> Create New Channel
          </div>

          <div className="grid gap-6">
            <div>
              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Channel Name</label>
              <div className="relative">
                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600" size={18} />
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Frontend-Hustle"
                  className="w-full bg-[#0f172a] border border-gray-700 pl-12 pr-4 py-3 rounded-xl focus:border-cyan-500 outline-none transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Description</label>
              <div className="relative">
                <Info className="absolute left-4 top-4 text-gray-600" size={18} />
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What is this space for?"
                  rows="2"
                  className="w-full bg-[#0f172a] border border-gray-700 pl-12 pr-4 py-3 rounded-xl focus:border-cyan-500 outline-none transition resize-none"
                />
              </div>
            </div>

            <button
              onClick={handleCreate}
              disabled={loading}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 px-8 py-3 rounded-xl font-bold transition transform hover:scale-[1.02] active:scale-95 disabled:opacity-50"
            >
              {loading ? "Initializing..." : "Launch Channel"}
            </button>
          </div>
        </section>

        {/* ROOM LIST SECTION */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold flex items-center gap-3">
              <Layers className="text-gray-500" size={20} />
              Existing Channels
              <span className="text-sm font-normal text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                {rooms.length}
              </span>
            </h2>
          </div>

          {rooms.length === 0 ? (
            <div className="text-center py-20 bg-[#111827] border border-dashed border-gray-800 rounded-2xl">
              <MessageSquare size={48} className="mx-auto text-gray-700 mb-4 opacity-20" />
              <p className="text-gray-500">No community rooms found. Create your first one above!</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {rooms.map((room) => (
                <div
                  key={room._id}
                  className="group p-6 bg-[#111827] border border-gray-800 rounded-2xl hover:border-cyan-500/50 transition-all shadow-lg flex justify-between items-start"
                >
                  <div className="space-y-2">
                    <h3 className="font-bold text-lg text-gray-100 flex items-center gap-2">
                      <span className="text-cyan-500">#</span> {room.name}
                    </h3>
                    <p className="text-sm text-gray-400 line-clamp-2 leading-relaxed">
                      {room.description || "No description provided for this channel."}
                    </p>
                    <div className="flex items-center gap-1 text-[10px] text-gray-600 font-bold uppercase tracking-widest pt-2">
                      <Calendar size={12} />
                      Created {new Date(room.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <button 
                    onClick={() => handleDelete(room._id)}
                    className="p-2 text-gray-600 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
                    title="Delete Room"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default AdminRooms;