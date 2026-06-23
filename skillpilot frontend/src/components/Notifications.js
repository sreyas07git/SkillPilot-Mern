import React, { useEffect, useState } from "react";
import api from "../api";

const Notifications = () => {

  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);

  // ================= FETCH =================
  const fetchNotifications = async () => {
    try {

      const res = await api.get("/api/notifications");

      setList(res.data);

      const unseen = res.data.filter(n => !n.seen).length;

      setUnread(unseen);

    } catch (err) {
      console.error("Notification fetch error:", err);
    }
  };

  // ================= MARK SEEN =================
  const markSeen = async () => {
    try {
      await api.put("/api/notifications/seen");
      setUnread(0);
    } catch (err) {
      console.error("Mark seen error:", err);
    }
  };

  // ================= TOGGLE =================
  const toggle = () => {

    setOpen(!open);

    if (!open) {
      markSeen();
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Auto refresh every 15s
    const interval = setInterval(fetchNotifications, 15000);

    return () => clearInterval(interval);

  }, []);

  return (

    <div className="relative">

      {/* 🔔 ICON */}
      <button
        onClick={toggle}
        className="relative text-2xl"
      >
        🔔

        {unread > 0 && (
          <span
            className="absolute -top-1 -right-1 bg-red-600 text-white
                       text-xs px-1 rounded-full"
          >
            {unread}
          </span>
        )}
      </button>


      {/* 📥 DROPDOWN */}
      {open && (

        <div
          className="absolute right-0 mt-2 w-72 bg-white border
                     rounded shadow-lg z-50"
        >

          <div className="p-3 font-semibold border-b">
            Notifications
          </div>

          <div className="max-h-64 overflow-y-auto">

            {list.length === 0 ? (

              <p className="p-3 text-gray-500 text-sm">
                No notifications
              </p>

            ) : (

              list.map(n => (

                <div
                  key={n._id}
                  className={`p-3 text-sm border-b
                    ${!n.seen ? "bg-indigo-50" : ""}`}
                >

                  <b>{n.fromUser?.name}</b>{" "}
                  {n.message}

                  <p className="text-xs text-gray-400">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>

                </div>

              ))

            )}

          </div>

        </div>

      )}

    </div>
  );
};

export default Notifications;