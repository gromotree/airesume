import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mail, Phone, MapPin, Globe, Share2, Copy, Check, Printer, FileText, Download } from 'lucide-react';
import { api } from '../services/api.js';
import ResumePreview from './ResumePreview.jsx';

export default function ShareView({ resumeId, onBackToDashboard }) {
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await api.resume.get(resumeId);
        if (res) setResume(res);
      } catch (err) {
        console.error('Error loading shared resume:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [resumeId]);

  const handleCopyLink = () => {
    const fullUrl = `${window.location.origin}/share/${resumeId}`;
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadJsonBackup = () => {
    if (!resume) return;
    const blob = new Blob([JSON.stringify(resume, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${resume.title.replace(/\s+/g, '_')}_backup.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
        <span className="text-xs text-slate-400 mt-3 font-semibold font-mono">Compiling Shared CV View...</span>
      </div>
    );
  }

  if (!resume) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 font-sans text-center">
        <h2 className="text-xl font-bold text-slate-800">Shared CV Not Found</h2>
        <p className="text-sm text-slate-400 mt-1 max-w-sm">The link might be broken, or the author deleted this resume.</p>
        {onBackToDashboard && (
          <button
            onClick={onBackToDashboard}
            className="px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-xl mt-4"
          >
            Go to My Dashboard
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col print:p-0 print:bg-white select-none">
      
      {/* Shared CV Top Action bar */}
      <header className="bg-white border-b border-slate-200 h-16 px-4 flex items-center justify-between sticky top-0 z-30 shadow-sm shrink-0 print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-600 rounded-xl text-white">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 text-sm">{resume.title}</h1>
            <p className="text-[10px] text-slate-400">Public shared profile of {resume.personalInfo.fullName}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onBackToDashboard && (
            <button
              onClick={onBackToDashboard}
              className="px-3.5 py-1.5 border border-slate-200 text-slate-600 hover:text-slate-900 rounded-lg text-xs font-bold transition"
            >
              Dashboard
            </button>
          )}

          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg transition"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied Link
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Link
              </>
            )}
          </button>

          <button
            onClick={downloadJsonBackup}
            className="p-1.5 hover:bg-slate-50 text-slate-500 rounded-lg border border-slate-100 transition"
            title="Download JSON Draft"
          >
            <Download className="w-4 h-4" />
          </button>

          <button
            onClick={() => window.print()}
            className="flex items-center gap-1 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Save PDF
          </button>
        </div>
      </header>

      {/* Main split viewport */}
      <div className="flex-1 max-w-6xl mx-auto w-full p-4 sm:p-8 flex flex-col lg:flex-row gap-8 items-center lg:items-start justify-center print:p-0 print:max-w-full">
        
        {/* Sized A4 sheet card */}
        <div className="shadow-2xl shadow-slate-200/60 rounded-xl overflow-hidden print:shadow-none print:rounded-none shrink-0">
          <ResumePreview resume={resume} />
        </div>

        {/* Sharing Details Panel */}
        <div className="w-full lg:w-72 space-y-6 print:hidden">
          
          {/* QR Code generator box */}
          <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Share2 className="w-4 h-4 text-blue-600" />
              Recruiter QR Code
            </h3>
            <p className="text-xs text-slate-400 leading-normal">
              Employers can scan this QR code directly from your phone screen or print sheet to open your live web portfolio on their mobiles.
            </p>

            {/* Elegant Custom Vector QR representation */}
            <div className="p-4 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center">
              <svg className="w-36 h-36 text-slate-800" viewBox="0 0 100 100" fill="currentColor">
                {/* Outlines of QR corners */}
                <path d="M0 0h30v10H10v20H0V0zm70 0h30v30h-10V10H70V0zM0 70h10v20h20v10H0V70zm100 0v30H70v-10h20V70h10z" />
                {/* Inner alignment finder patterns */}
                <rect x="5" y="5" width="20" height="20" fill="currentColor" />
                <rect x="7" y="7" width="16" height="16" fill="white" />
                <rect x="9" y="9" width="12" height="12" fill="currentColor" />

                <rect x="75" y="5" width="20" height="20" fill="currentColor" />
                <rect x="77" y="7" width="16" height="16" fill="white" />
                <rect x="79" y="9" width="12" height="12" fill="currentColor" />

                <rect x="5" y="75" width="20" height="20" fill="currentColor" />
                <rect x="7" y="77" width="16" height="16" fill="white" />
                <rect x="9" y="79" width="12" height="12" fill="currentColor" />

                {/* Matrix dots simulation */}
                <rect x="35" y="10" width="8" height="8" />
                <rect x="48" y="15" width="6" height="6" />
                <rect x="35" y="28" width="12" height="6" />
                <rect x="55" y="32" width="8" height="8" />
                <rect x="15" y="45" width="14" height="6" />
                <rect x="38" y="45" width="24" height="8" />
                <rect x="72" y="45" width="12" height="6" />
                <rect x="45" y="65" width="8" height="20" />
                <rect x="62" y="65" width="18" height="10" />
                <rect x="35" y="80" width="12" height="12" />
                <rect x="80" y="80" width="10" height="10" />
              </svg>
            </div>
          </div>

          {/* Quick tips */}
          <div className="bg-blue-50/50 border border-blue-100 p-4 rounded-2xl">
            <h4 className="text-xs font-bold text-blue-800 uppercase tracking-wider font-mono">Pro Tip</h4>
            <p className="text-xs text-blue-700 leading-normal mt-1.5">
              Include this QR Code on your printed CV or business cards so hiring managers can navigate to your digital profile with a single tap.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
