import React, { useState } from "react";
import { Star, Send, MessageSquare, Quote } from "lucide-react";
import api from "../api"; // ✅ IMPORTANT

const CourseFeedback = ({ courseId, courseName }) => {

  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      console.log("Submitting:", { courseId, rating, comment });

      await api.post("/api/feedback", {
        courseId,   // ✅ MUST BE ObjectId
        rating,
        comment
      });

      setIsSubmitted(true);

    } catch (err) {
      console.error("❌ Error submitting feedback:", err);
      alert("Failed to submit feedback");
    }
  };

  if (isSubmitted) {
    return (
      <div className="w-[1000px] bg-white/80 backdrop-blur-md rounded-3xl p-12 text-center shadow-xl border border-white animate-in fade-in zoom-in duration-500">
        <div className="bg-green-100 text-green-600 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
          <Send size={40} />
        </div>
        <h3 className="text-3xl font-bold text-slate-800">Review Submitted!</h3>
        <p className="text-slate-500 mt-2 text-lg">Thank you for helping the SkillPilot community grow.</p>
      </div>
    );
  }

  return (
    <div className="w-[1000px] bg-white/40 backdrop-blur-xl rounded-[2.5rem] p-1 shadow-2xl border border-white/50 mb-20 overflow-hidden font-sans">
      <div className="bg-white/60 p-12 rounded-[2.3rem]">
        <div className="flex flex-col md:flex-row gap-12">
         
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center gap-2 bg-blue-600/10 text-blue-700 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-widest">
              <MessageSquare size={14} />
              Step 2: Share Experience
            </div>
           
            <h2 className="text-4xl font-black text-slate-900 leading-tight">
              How was your <br />
              <span className="text-blue-700 underline decoration-amber-400 underline-offset-8">journey?</span>
            </h2>
           
            <p className="text-slate-500 text-lg leading-relaxed italic">
              "Your insights help us maintain the high standard of excellence at SkillPilot."
            </p>

            <div className="pt-4 flex items-center gap-4 text-slate-400">
              <Quote size={40} className="opacity-20" />
              <span className="text-sm font-medium uppercase tracking-tighter">
                Evaluating: {courseName}
              </span>
            </div>
          </div>

          <div className="flex-[1.4] bg-white rounded-3xl p-8 shadow-xl border border-slate-100">
            <form onSubmit={handleSubmit} className="space-y-8">
             
              <div className="text-center">
                <label className="block text-xs font-bold uppercase tracking-[0.2em] text-slate-400 mb-6">
                  Your Rating
                </label>

                <div className="flex justify-center gap-3">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHover(star)}
                      onMouseLeave={() => setHover(0)}
                      onClick={() => setRating(star)}
                    >
                      <Star
                        size={48}
                        fill={(hover || rating) >= star ? "#2563eb" : "transparent"}
                        color={(hover || rating) >= star ? "#2563eb" : "#cbd5e1"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full bg-white text-black placeholder-gray-400 border border-slate-300 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Write your feedback..."
            />

              <button
                type="submit"
                disabled={!rating}
                className="w-full py-4 bg-blue-600 text-white rounded-xl font-bold"
              >
                Submit Review
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseFeedback;