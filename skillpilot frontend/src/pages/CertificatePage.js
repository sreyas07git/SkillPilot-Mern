import React, { useRef, useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom"; 
import { Download, ShieldCheck, Award, ArrowLeft } from "lucide-react"; 
import api from "../api";
import CourseFeedback from "./CourseFeedback";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const CertificatePage = () => {
  const { id } = useParams();
  const navigate = useNavigate(); 
  const userName = localStorage.getItem("userName") || "Valued Learner";
  const userRole = localStorage.getItem("role"); // Get role to determine dashboard path
  const certificateRef = useRef(null);

  const serialNumber = `SP-${id.slice(0, 3).toUpperCase()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

  const formatCourseName = (courseId) => {
    return courseId.split("-").map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(" ");
  };

  const [courseName, setCourseName] = useState("");

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await api.get(`/api/courses/${id}`);
        setCourseName(res.data.title);
      } catch (error) {
        console.log("Course fetch failed");
      }
    };

    fetchCourse();
  }, [id]);

  // Function to handle going back to the correct dashboard
  const handleBackToDashboard = () => {
    if (userRole === "admin") {
      navigate("/admin");
    } else {
      navigate("/employee");
    }
  };

  const downloadPDF = async () => {
    const element = certificateRef.current;
    const canvas = await html2canvas(element, { scale: 4, useCORS: true });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("l", "mm", "a4");
    pdf.addImage(imgData, "PNG", 0, 0, 297, 210);
    pdf.save(`SkillPilot-${userName}.pdf`);
  };

  return (
    <div className="min-h-screen bg-slate-200 flex flex-col items-center py-12 px-6">
      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=Dancing+Script:wght@600&family=Cinzel:wght@400;700&family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap');
          .certificate-bg {
            background: #ffffff;
            background-image: url("https://www.transparenttextures.com/patterns/cream-paper.png");
          }
        `}
      </style>

      {/* Action Header */}
      <div className="w-[1000px] flex justify-between items-center mb-8 px-2">
        <div className="flex items-center gap-4">
          {/* Updated Back Button with dynamic routing */}
          <button 
            onClick={handleBackToDashboard} 
            className="flex items-center gap-2 text-slate-600 hover:text-blue-700 font-semibold transition-colors group"
          >
            <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
            Back to Dashboard
          </button>
          
          <div className="h-6 w-[1px] bg-slate-400 mx-2"></div>

          <div className="flex items-center gap-3">
            <ShieldCheck className="text-blue-700" size={32} />
            <h1 className="text-xl font-sans font-bold text-slate-800 uppercase tracking-tight">Verified Achievement</h1>
          </div>
        </div>

        <button 
          onClick={downloadPDF} 
          className="bg-slate-900 text-white px-8 py-3 rounded-lg font-sans font-bold hover:bg-blue-800 transition-all flex items-center gap-2 shadow-lg"
        >
          <Download size={18} /> Export Official PDF
        </button>
      </div>

      {/* Certificate Content */}
      <div ref={certificateRef} className="relative shadow-2xl overflow-hidden rounded-sm">
        <div className="certificate-bg w-[1000px] h-[700px] p-12 flex flex-col items-center justify-between border-[2px] border-slate-300 relative">
          
          {/* Border Details */}
          <div className="absolute inset-4 border-[1px] border-slate-200 pointer-events-none" />
          <div className="absolute inset-6 border-[6px] border-double border-slate-900 pointer-events-none" />

          {/* Header */}
          <div className="text-center mt-10 z-10">
            <h1 className="text-4xl font-['Cinzel'] font-bold tracking-[0.3em] text-slate-900">
              SKILL<span className="text-blue-700">PILOT</span>
            </h1>
            <p className="uppercase tracking-[0.4em] text-[9px] font-sans font-bold text-slate-400 mt-2">Professional Excellence & Global Accreditation</p>
          </div>

          {/* Main Body */}
          <div className="text-center z-10 flex flex-col items-center px-20">
            <h2 className="text-xl font-['Cinzel'] text-amber-600 font-bold tracking-[0.25em] mb-8">Certificate of Completion</h2>
            <p className="font-['Libre_Baskerville'] italic text-slate-500 text-lg mb-4">This is to certify that</p>
            <h3 className="text-6xl font-['Libre_Baskerville'] font-bold text-slate-900 border-b-2 border-slate-100 pb-2 mb-8">
              {userName}
            </h3>
            <p className="font-['Libre_Baskerville'] text-slate-600 text-base leading-relaxed max-w-xl">
              has successfully completed all academic requirements and final examinations for the professional certification course in
            </p>
            <h4 className="mt-6 text-2xl font-bold text-blue-900 uppercase tracking-widest font-sans">
              {courseName}
            </h4>
          </div>

          {/* Footer */}
          <div className="w-full grid grid-cols-3 items-end px-16 mb-8 z-10">
            
            {/* Date Section */}
            <div className="text-center flex flex-col items-center">
              <div className="w-40 border-b border-slate-400 pb-1">
                <span className="text-slate-800 font-bold font-serif text-sm">
                  {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <p className="uppercase text-[9px] tracking-[0.2em] font-bold text-slate-400 mt-2">Date Issued</p>
            </div>

            {/* Seal Section */}
            <div className="flex justify-center">
              <div className="w-24 h-24 rounded-full border-2 border-amber-500 bg-amber-50 flex items-center justify-center relative shadow-inner">
                 <div className="w-20 h-20 rounded-full border border-dashed border-amber-400 flex flex-col items-center justify-center text-amber-700">
                    <Award size={24} />
                    <span className="text-[7px] font-bold uppercase mt-1">SkillPilot</span>
                    <span className="text-[7px] font-bold uppercase">Official Seal</span>
                 </div>
              </div>
            </div>

            {/* Signature Section */}
            <div className="text-center flex flex-col items-center">
              <div className="w-48 relative flex flex-col items-center">
                <span 
                  className="text-4xl text-blue-900 absolute -top-10 rotate-[-2deg]" 
                  style={{ fontFamily: "'Dancing Script', cursive" }}>
                  Sreyas Joshy
                </span>
                <div className="w-full border-b border-slate-400" />
              </div>
              <p className="uppercase text-[9px] tracking-[0.2em] font-bold text-slate-400 mt-2">Authorized Signature</p>
            </div>

          </div>

          {/* ID Tag */}
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 opacity-20">
             <p className="font-mono text-[8px] tracking-widest uppercase">Verification ID: {serialNumber}</p>
          </div>

        </div>
      </div>

      <CourseFeedback courseId={id} />
    </div>
  );
};

export default CertificatePage;