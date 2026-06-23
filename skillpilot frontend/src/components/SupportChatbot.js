import React, { useState, useEffect, useRef } from "react";
import { FiMessageCircle, FiSend, FiX, FiBookOpen, FiCpu, FiUsers, FiAlertCircle } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const SupportChatbot = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [reportMode, setReportMode] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Greetings! 🚀 I'm your SkillPilot concierge. I'm here to help you navigate your learning journey or resolve technical hurdles. How can I assist you today?"
    }
  ]);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  /* ================= PREMIUM BOT LOGIC ================= */

  const getBotResponse = (msg) => {
    const text = msg.toLowerCase();

    if (text.includes("hi") || text.includes("hello") || text.includes("hey")) {
      return {
        text: "Hello! I'm the SkillPilot assistant. I can help you explore our Expert-led Courses, join the Community, or report technical issues. What's on your mind?"
      };
    }

    if (text.includes("course") || text.includes("explore")) {
      return {
        text: "Excellent choice. Our curriculum is designed by industry experts to take you from zero to job-ready. I'm redirecting you to our Course Catalog now.",
        action: "/courses"
      };
    }

    if (text.includes("quiz") || text.includes("test")) {
      return {
        text: "Knowledge is power, but retention is key! 🧠 Our interactive quizzes are designed to challenge your understanding after every module. You'll find them integrated within your lessons."
      };
    }

    if (text.includes("community") || text.includes("room")) {
      return {
        text: "The best way to learn is together. 🤝 Our Community Hub is buzzing with mentors and fellow learners. I’ll take you there now so you can join the conversation.",
        action: "/community"
      };
    }

    if (text.includes("issue") || text.includes("problem") || text.includes("bug")) {
      setReportMode(true);
      return {
        text: "I'm sorry to hear you've encountered a hurdle. 🛠️ Please describe the issue in detail below, and I will escalate this directly to our technical support team for an immediate review."
      };
    }

    if (text.includes("help")) {
      return {
        text: "I am equipped to assist you with: \n\n • Navigating our Course Library \n • Locating Quizzes & Assessments \n • Accessing Community Discussions \n • Reporting technical glitches \n\n What can I do for you?"
      };
    }

    return {
      text: "I didn't quite catch that, but I'm learning every day! 💡 Would you like to explore our Courses, join the Community, or report a specific issue?"
    };
  };

  /* ================= REPORT ISSUE API ================= */

  const reportIssue = async (message) => {
    setIsTyping(true);
    try {
      const ticketId = `ST-${Math.floor(1000 + Math.random() * 9000)}`;
      
      await fetch("http://localhost:5000/api/support/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          user: "Anonymous",
          message: message,
          ticketId: ticketId,
          page: window.location.pathname
        })
      });

      setTimeout(() => {
        setIsTyping(false);
        setMessages(prev => [
          ...prev,
          {
            sender: "bot",
            text: `✅ System Update: Your issue has been logged under Ticket #${ticketId}. Our engineering team has been notified and will review this shortly.`
          }
        ]);
        setReportMode(false);
      }, 1500);

    } catch (error) {
      setIsTyping(false);
      setMessages(prev => [
        ...prev,
        { sender: "bot", text: "⚠ Communication Error: I couldn't reach the support server. Please try again or check your connection." }
      ]);
    }
  };

  /* ================= SEND MESSAGE ================= */

  const sendMessage = (message = input) => {
    if (!message.trim()) return;

    const userMsg = { sender: "user", text: message };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    if (reportMode) {
      reportIssue(message);
      return;
    }

    setIsTyping(true);

    // Simulate "Thinking" delay
    setTimeout(() => {
      setIsTyping(false);
      const bot = getBotResponse(message);
      const botMsg = { sender: "bot", text: bot.text };
      setMessages(prev => [...prev, botMsg]);

      if (bot.action) {
        setTimeout(() => navigate(bot.action), 1500);
      }
    }, 1000);
  };

  return (
    <>
      {/* Floating Chat Icon */}
      <div
        onClick={() => setOpen(!open)}
        style={fabStyle}
      >
        {open ? <FiX /> : <FiMessageCircle />}
      </div>

      {/* Main Chat Window */}
      {open && (
        <div style={chatWindowStyle}>
          {/* Header */}
          <div style={headerStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div style={onlineIndicator} />
              SkillPilot Concierge
            </div>
            <FiX style={{ cursor: "pointer", opacity: 0.8 }} onClick={() => setOpen(false)} />
          </div>

          {/* Messages Area */}
          <div style={messageListStyle}>
            {messages.map((m, i) => (
              <div key={i} style={{ textAlign: m.sender === "user" ? "right" : "left", margin: "12px 0" }}>
                <div
                  style={{
                    background: m.sender === "user" ? "#06b6d4" : "#1e293b",
                    color: "white",
                    padding: "10px 14px",
                    borderRadius: m.sender === "user" ? "14px 14px 2px 14px" : "14px 14px 14px 2px",
                    display: "inline-block",
                    maxWidth: "85%",
                    fontSize: "14px",
                    lineHeight: "1.5",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.1)",
                    border: m.sender === "user" ? "none" : "1px solid #334155"
                  }}
                >
                  {m.text}
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div style={{ textAlign: "left", margin: "8px 0" }}>
                <span style={{ ...typingBubbleStyle }}>SkillPilot is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Action Buttons */}
          <div style={quickActionsStyle}>
            <button onClick={() => sendMessage("Explore Courses")} style={btnStyle}><FiBookOpen size={12}/> Courses</button>
            <button onClick={() => sendMessage("Take a Quiz")} style={btnStyle}><FiCpu size={12}/> Quizzes</button>
            <button onClick={() => sendMessage("Join Community")} style={btnStyle}><FiUsers size={12}/> Community</button>
            <button onClick={() => sendMessage("Report a bug")} style={btnStyle}><FiAlertCircle size={12}/> Report Issue</button>
          </div>

          {/* Input Area */}
          <div style={inputContainerStyle}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
              placeholder="How can I help you today?"
              style={inputStyle}
            />
            <button onClick={() => sendMessage()} style={sendButtonStyle}>
              <FiSend />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

/* ================= STYLES (PREMIUM DARK THEME) ================= */

const fabStyle = {
  position: "fixed", bottom: "25px", right: "25px",
  background: "linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)",
  padding: "16px", borderRadius: "50%", cursor: "pointer",
  color: "white", fontSize: "24px", zIndex: 1001,
  boxShadow: "0 8px 24px rgba(6, 182, 212, 0.4)",
  transition: "transform 0.2s ease"
};

const chatWindowStyle = {
  position: "fixed", bottom: "95px", right: "25px",
  width: "350px", height: "500px", background: "#0f172a",
  borderRadius: "20px", display: "flex", flexDirection: "column",
  overflow: "hidden", boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
  zIndex: 1000, border: "1px solid #1e293b"
};

const headerStyle = {
  background: "#06b6d4", padding: "18px", color: "white",
  display: "flex", justifyContent: "space-between",
  alignItems: "center", fontWeight: "600", letterSpacing: "0.5px"
};

const onlineIndicator = {
  width: "8px", height: "8px", background: "#4ade80",
  borderRadius: "50%", boxShadow: "0 0 8px #4ade80"
};

const messageListStyle = {
  flex: 1, padding: "20px", overflowY: "auto",
  background: "linear-gradient(to bottom, #0f172a, #111827)"
};

const quickActionsStyle = {
  padding: "12px", display: "flex", flexWrap: "wrap",
  gap: "8px", borderTop: "1px solid #1e293b", background: "#0f172a"
};

const btnStyle = {
  background: "#1e293b", color: "#94a3b8", border: "1px solid #334155",
  padding: "6px 12px", borderRadius: "8px", cursor: "pointer",
  fontSize: "12px", fontWeight: "500", display: "flex",
  alignItems: "center", gap: "6px", transition: "all 0.2s"
};

const inputContainerStyle = {
  display: "flex", padding: "10px", background: "#1e293b",
  alignItems: "center"
};

const inputStyle = {
  flex: 1, padding: "12px", border: "none", outline: "none",
  background: "transparent", color: "white", fontSize: "14px"
};

const sendButtonStyle = {
  background: "#06b6d4", border: "none", padding: "10px",
  borderRadius: "10px", cursor: "pointer", color: "white",
  display: "flex", alignItems: "center", justifyContent: "center"
};

const typingBubbleStyle = {
  fontSize: "12px", color: "#64748b", fontStyle: "italic",
  marginLeft: "4px"
};

export default SupportChatbot;