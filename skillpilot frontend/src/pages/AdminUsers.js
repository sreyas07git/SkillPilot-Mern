import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";
import { Trash2, User, Mail, ShieldCheck } from "lucide-react";

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/admin/users");
      setUsers(res.data);
    } catch (error) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user? This action cannot be undone.")) return;
    try {
      await api.delete(`/api/admin/users/${id}`);
      toast.success("User successfully removed");
      fetchUsers();
    } catch (error) {
      toast.error("Delete failed. Please try again.");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div className="p-8 text-white min-h-screen bg-[#0f172a]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Manage Users</h1>
          <p className="text-gray-400 mt-1">View and manage all SkillPilot platform members.</p>
        </div>
        <div className="bg-blue-600/10 border border-blue-500/20 px-4 py-2 rounded-lg">
          <span className="text-blue-400 font-medium">Total Users: {users.length}</span>
        </div>
      </div>

      <div className="bg-[#111827] rounded-xl border border-gray-800 overflow-hidden shadow-xl">
        <table className="w-full text-left">
          <thead className="bg-gray-800/50 text-gray-400 uppercase text-xs font-semibold">
            <tr>
              <th className="p-4 border-b border-gray-700">User Details</th>
              <th className="p-4 border-b border-gray-700">Role</th>
              <th className="p-4 border-b border-gray-700 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-800">
            {users.length > 0 ? (
              users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-800/30 transition-colors group">
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold">
                        {u.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-semibold text-gray-100">{u.name}</p>
                        <p className="text-sm text-gray-400 flex items-center gap-1">
                          <Mail size={12} /> {u.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                      u.role === 'admin' 
                        ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' 
                        : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => deleteUser(u._id)}
                      className="inline-flex items-center gap-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white p-2 rounded-lg transition-all duration-200 border border-red-500/20"
                      title="Delete User"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              !loading && (
                <tr>
                  <td colSpan="3" className="p-12 text-center text-gray-500">
                    <User size={48} className="mx-auto mb-4 opacity-20" />
                    <p>No users found in the system.</p>
                  </td>
                </tr>
              )
            )}
          </tbody>
        </table>
        
        {loading && (
          <div className="p-10 text-center text-blue-500">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-current mx-auto"></div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminUsers;