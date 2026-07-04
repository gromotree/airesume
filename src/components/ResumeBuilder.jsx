import { useState, useEffect } from 'react';
import { 
  ArrowLeft, ChevronDown, Plus, Trash2, 
  ArrowUp, Palette, Cpu, AlignLeft,
  Printer, ZoomIn, ZoomOut, Sparkles
} from 'lucide-react';
import { useAppStore } from '../store.js';
import ResumePreview from './ResumePreview.jsx';

export default function ResumeBuilder({ onBack }) {
  const { activeResume, updateActiveResume, saveActiveResume, generateSummary, improveBulletPoint, generateSkills, analyzeATS, loading, addToast } = useAppStore();
  const [activeTab, setActiveTab] = useState('content');
  const [openSection, setOpenSection] = useState('personal');
  const [zoom, setZoom] = useState(100);

  // ATS States
  const [jobDescription, setJobDescription] = useState('');
  const [atsResult, setAtsResult] = useState(null);

  // AI Generation Loading States
  const [aiLoading, setAiLoading] = useState({});

  // Trigger auto-save whenever activeResume updates
  useEffect(() => {
    const timer = setTimeout(() => {
      saveActiveResume();
    }, 2000); // Debounced auto-save every 2s of silence
    return () => clearTimeout(timer);
  }, [activeResume]);

  if (!activeResume) return null;

  const updatePersonalInfo = (field, value) => {
    updateActiveResume({
      personalInfo: {
        ...activeResume.personalInfo,
        [field]: value
      }
    });
  };

  const handleAddSocialLink = () => {
    const nextLinks = [...activeResume.personalInfo.socialLinks, { platform: 'LinkedIn', url: '' }];
    updatePersonalInfo('socialLinks', nextLinks);
  };

  const handleUpdateSocialLink = (index, field, value) => {
    const nextLinks = [...activeResume.personalInfo.socialLinks];
    nextLinks[index] = { ...nextLinks[index], [field]: value };
    updatePersonalInfo('socialLinks', nextLinks);
  };

  const handleDeleteSocialLink = (index) => {
    const nextLinks = activeResume.personalInfo.socialLinks.filter((_, i) => i !== index);
    updatePersonalInfo('socialLinks', nextLinks);
  };

  // Generic list modifier helpers (Experience, Education, Projects, Skills, etc.)
  const addListItem = (field) => {
    const defaultItems = {
      experience: {
        id: 'exp_' + Math.random().toString(36).substr(2, 9),
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        current: false,
        description: ['']
      },
      education: {
        id: 'edu_' + Math.random().toString(36).substr(2, 9),
        institution: '',
        degree: '',
        studyField: '',
        startDate: '',
        endDate: '',
        score: ''
      },
      projects: {
        id: 'proj_' + Math.random().toString(36).substr(2, 9),
        name: '',
        description: '',
        technologies: [],
        link: ''
      },
      skills: {
        id: 'sk_' + Math.random().toString(36).substr(2, 9),
        name: '',
        level: 'Intermediate',
        category: 'Technical'
      },
      languages: {
        id: 'lang_' + Math.random().toString(36).substr(2, 9),
        name: '',
        level: 'Professional'
      },
      certificates: {
        id: 'cert_' + Math.random().toString(36).substr(2, 9),
        name: '',
        issuer: '',
        date: '',
        link: ''
      },
      achievements: {
        id: 'ach_' + Math.random().toString(36).substr(2, 9),
        title: '',
        description: '',
        date: ''
      },
      customSections: {
        id: 'cust_' + Math.random().toString(36).substr(2, 9),
        title: 'New Section',
        content: ''
      }
    };

    updateActiveResume({
      [field]: [...(activeResume[field] || []), defaultItems[field]]
    });
  };

  const updateListItem = (field, index, itemUpdates) => {
    const list = [...(activeResume[field] || [])];
    list[index] = { ...list[index], ...itemUpdates };
    updateActiveResume({ [field]: list });
  };

  const deleteListItem = (field, index) => {
    const list = [...(activeResume[field] || [])].filter((_, i) => i !== index);
    updateActiveResume({ [field]: list });
  };

  // Reordering lists safely (Up/Down actions)
  const moveItem = (field, index, direction) => {
    const list = [...(activeResume[field] || [])];
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === list.length - 1) return;

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const temp = list[index];
    list[index] = list[targetIdx];
    list[targetIdx] = temp;

    updateActiveResume({ [field]: list });
  };

  // AI summary call
  const triggerAiSummary = async () => {
    if (!activeResume.personalInfo.jobTitle) {
      addToast('Please enter a job title first so the AI has context.', 'info');
      return;
    }
    setAiLoading(prev => ({ ...prev, summary: true }));
    try {
      const skillsStr = activeResume.skills.map(s => s.name).slice(0, 5).join(', ');
      const text = await generateSummary({
        jobTitle: activeResume.personalInfo.jobTitle,
        keySkills: skillsStr || 'Modern software development, fast learning'
      });
      if (text) {
        updateActiveResume({ summary: text });
        addToast('Professional summary generated with Gemini!', 'success');
      }
    } finally {
      setAiLoading(prev => ({ ...prev, summary: false }));
    }
  };

  // AI skills builder call
  const triggerAiSkills = async () => {
    if (!activeResume.personalInfo.jobTitle) {
      addToast('Please write a Job Title in Personal Info first.', 'info');
      return;
    }
    setAiLoading(prev => ({ ...prev, skills: true }));
    try {
      await generateSkills(activeResume.personalInfo.jobTitle);
    } finally {
      setAiLoading(prev => ({ ...prev, skills: false }));
    }
  };

  // AI experience bullet enhancer call
  const triggerAiImproveBullet = async (expIndex, bulletIndex) => {
    const exp = activeResume.experience[expIndex];
    const original = exp.description[bulletIndex];
    if (!original.trim()) {
      addToast('Please type a draft bullet point first to let Gemini improve it.', 'info');
      return;
    }
    setAiLoading(prev => ({ ...prev, [`bullet-${expIndex}-${bulletIndex}`]: true }));
    try {
      const variations = await improveBulletPoint(original, activeResume.personalInfo.jobTitle);
      if (variations && variations.length > 0) {
        const nextBullets = [...exp.description];
        nextBullets[bulletIndex] = variations[0];
        updateListItem('experience', expIndex, { description: nextBullets });
        addToast('Bullet point elevated using active action verbs and metrics!', 'success');
      }
    } finally {
      setAiLoading(prev => ({ ...prev, [`bullet-${expIndex}-${bulletIndex}`]: false }));
    }
  };

  // ATS score optimizer trigger
  const runATSScoring = async () => {
    if (!jobDescription.trim()) {
      addToast('Please paste a Job Description first.', 'info');
      return;
    }
    try {
      const result = await analyzeATS(activeResume.id, jobDescription);
      setAtsResult(result);
    } catch (_) {
      // Handled in store
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans">
      
      {/* Header Panel */}
      <header className="bg-white border-b border-slate-200 h-16 px-4 flex items-center justify-between sticky top-0 z-30 shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 hover:bg-slate-50 text-slate-500 hover:text-slate-900 rounded-xl transition"
            id="btn-back-dashboard"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="h-5 w-[1px] bg-slate-200" />
          <div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={activeResume.title}
                onChange={(e) => updateActiveResume({ title: e.target.value })}
                className="font-bold text-slate-900 text-sm focus:bg-slate-50 border border-transparent hover:border-slate-200 px-2 py-0.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                id="input-builder-resume-title"
              />
              <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-0.5 font-bold rounded-md uppercase font-mono">
                Autosaved
              </span>
            </div>
            <p className="text-[10px] text-slate-400 pl-2">Last edit made recently</p>
          </div>
        </div>

        {/* Builder Toolbar */}
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-xl">
            {[
              { id: 'content', label: 'CV Content', icon: AlignLeft },
              { id: 'theme', label: 'Theme Styling', icon: Palette },
              { id: 'ats', label: 'ATS Score Check', icon: Cpu }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold rounded-lg transition ${
                    activeTab === tab.id 
                      ? 'bg-white text-slate-950 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  id={`tab-btn-${tab.id}`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="h-5 w-[1px] bg-slate-200" />

          {/* Quick export trigger */}
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition"
            id="btn-print-cv"
          >
            <Printer className="w-3.5 h-3.5" />
            PDF Export
          </button>
        </div>
      </header>

      {/* Main Splitscreen Editor */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        
        {/* Left Control Column (Accordion Forms) */}
        <aside className="w-full md:w-[480px] bg-white border-r border-slate-200 flex flex-col overflow-y-auto shrink-0 z-10">
          
          {activeTab === 'content' && (
            <div className="p-4 space-y-4">
              
              {/* SECTION 1: Personal Info */}
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm bg-white">
                <button
                  onClick={() => setOpenSection(openSection === 'personal' ? '' : 'personal')}
                  className="w-full px-4 py-3.5 flex items-center justify-between bg-slate-50 hover:bg-slate-50/80 transition"
                  id="accordion-trigger-personal"
                >
                  <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Personal Information
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openSection === 'personal' ? 'rotate-180' : ''}`} />
                </button>

                {openSection === 'personal' && (
                  <div className="p-4 space-y-4 border-t border-slate-100" id="section-personal">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Full Name</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo.fullName}
                          onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          placeholder="John Doe"
                          id="input-fullName"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Professional Title</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo.jobTitle}
                          onChange={(e) => updatePersonalInfo('jobTitle', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          placeholder="Senior Software Engineer"
                          id="input-jobTitle"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Email</label>
                        <input
                          type="email"
                          value={activeResume.personalInfo.email}
                          onChange={(e) => updatePersonalInfo('email', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          placeholder="john@example.com"
                          id="input-personal-email"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Phone</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo.phone}
                          onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          placeholder="+1 (555) 000-0000"
                          id="input-personal-phone"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Location</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo.location}
                          onChange={(e) => updatePersonalInfo('location', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          placeholder="San Francisco, CA"
                          id="input-personal-location"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Website Portfolio</label>
                        <input
                          type="text"
                          value={activeResume.personalInfo.website}
                          onChange={(e) => updatePersonalInfo('website', e.target.value)}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                          placeholder="https://myportfolio.io"
                          id="input-personal-website"
                        />
                      </div>
                    </div>

                    {/* Social Links Sub-form */}
                    <div className="space-y-2 pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Social Links</span>
                        <button
                          type="button"
                          onClick={handleAddSocialLink}
                          className="text-[10px] text-blue-600 font-bold hover:underline"
                        >
                          + Add Social
                        </button>
                      </div>

                      {activeResume.personalInfo.socialLinks.map((link, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                          <select
                            value={link.platform}
                            onChange={(e) => handleUpdateSocialLink(idx, 'platform', e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg text-xs px-2 py-1.5 focus:outline-none"
                          >
                            <option value="LinkedIn">LinkedIn</option>
                            <option value="GitHub">GitHub</option>
                            <option value="Twitter">X / Twitter</option>
                            <option value="Dribbble">Dribbble</option>
                          </select>
                          <input
                            type="text"
                            value={link.url}
                            onChange={(e) => handleUpdateSocialLink(idx, 'url', e.target.value)}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg text-xs px-2 py-1.5"
                            placeholder="url link"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeleteSocialLink(idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 2: Career Summary */}
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm bg-white">
                <button
                  onClick={() => setOpenSection(openSection === 'summary' ? '' : 'summary')}
                  className="w-full px-4 py-3.5 flex items-center justify-between bg-slate-50 hover:bg-slate-50/80 transition"
                  id="accordion-trigger-summary"
                >
                  <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Career Summary
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openSection === 'summary' ? 'rotate-180' : ''}`} />
                </button>

                {openSection === 'summary' && (
                  <div className="p-4 space-y-3 border-t border-slate-100" id="section-summary">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Write or Auto-Generate</span>
                      <button
                        type="button"
                        disabled={aiLoading.summary}
                        onClick={triggerAiSummary}
                        className="flex items-center gap-1 px-2.5 py-1 text-[10px] font-extrabold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition"
                      >
                        <Sparkles className="w-3 h-3 text-blue-500 animate-pulse" />
                        {aiLoading.summary ? 'Gemini Crafting...' : 'Gemini Auto-Write'}
                      </button>
                    </div>
                    <textarea
                      value={activeResume.summary}
                      onChange={(e) => updateActiveResume({ summary: e.target.value })}
                      rows={5}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs leading-relaxed focus:outline-none focus:ring-1 focus:ring-blue-500"
                      placeholder="e.g. Dedicated engineer with expertise in front-end microarchitectures..."
                      id="textarea-summary"
                    />
                  </div>
                )}
              </div>

              {/* SECTION 3: Work Experience */}
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm bg-white">
                <button
                  onClick={() => setOpenSection(openSection === 'experience' ? '' : 'experience')}
                  className="w-full px-4 py-3.5 flex items-center justify-between bg-slate-50 hover:bg-slate-50/80 transition"
                  id="accordion-trigger-experience"
                >
                  <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Work Experience
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openSection === 'experience' ? 'rotate-180' : ''}`} />
                </button>

                {openSection === 'experience' && (
                  <div className="p-4 space-y-4 border-t border-slate-100" id="section-experience">
                    {activeResume.experience.map((exp, expIdx) => (
                      <div key={exp.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 space-y-3 relative group/exp">
                        
                        {/* Control buttons */}
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-500">Position #{expIdx + 1}</span>
                          <div className="flex items-center gap-1 opacity-60 group-hover/exp:opacity-100 transition">
                            <button
                              type="button"
                              onClick={() => moveItem('experience', expIdx, 'up')}
                              className="p-1 hover:bg-slate-200 rounded text-slate-500"
                              title="Move Up"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveItem('experience', expIdx, 'down')}
                              className="p-1 hover:bg-slate-200 rounded text-slate-500"
                              title="Move Down"
                            >
                              <ArrowUp className="w-3 h-3 rotate-180" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteListItem('experience', expIdx)}
                              className="p-1 hover:bg-rose-100 text-rose-600 rounded"
                              title="Delete Item"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={exp.company}
                            onChange={(e) => updateListItem('experience', expIdx, { company: e.target.value })}
                            placeholder="Company Name"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                          <input
                            type="text"
                            value={exp.position}
                            onChange={(e) => updateListItem('experience', expIdx, { position: e.target.value })}
                            placeholder="Position / Title"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={exp.startDate}
                            onChange={(e) => updateListItem('experience', expIdx, { startDate: e.target.value })}
                            placeholder="Start Date (e.g. Jan 2024)"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                          <input
                            type="text"
                            disabled={exp.current}
                            value={exp.current ? 'Present' : exp.endDate}
                            onChange={(e) => updateListItem('experience', expIdx, { endDate: e.target.value })}
                            placeholder="End Date"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs disabled:bg-slate-100"
                          />
                        </div>

                        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={exp.current}
                            onChange={(e) => updateListItem('experience', expIdx, { current: e.target.checked })}
                            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500/20"
                          />
                          I currently work here
                        </label>

                        {/* Bullet point compiler */}
                        <div className="space-y-2 pt-2 border-t border-slate-100">
                          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400">
                            <span>Key Achievements & Bullets</span>
                            <button
                              type="button"
                              onClick={() => {
                                const nextB = [...exp.description, ''];
                                updateListItem('experience', expIdx, { description: nextB });
                              }}
                              className="text-blue-600 hover:underline"
                            >
                              + Add Achievement Line
                            </button>
                          </div>

                          {exp.description.map((bullet, bulletIdx) => (
                            <div key={bulletIdx} className="flex gap-2 items-start">
                              <textarea
                                value={bullet}
                                onChange={(e) => {
                                  const nextB = [...exp.description];
                                  nextB[bulletIdx] = e.target.value;
                                  updateListItem('experience', expIdx, { description: nextB });
                                }}
                                rows={2}
                                className="flex-1 bg-white border border-slate-200 rounded-lg p-2 text-xs leading-normal"
                                placeholder="Worked on checkout flows..."
                              />
                              
                              <div className="flex flex-col gap-1">
                                <button
                                  type="button"
                                  disabled={aiLoading[`bullet-${expIdx}-${bulletIdx}`]}
                                  onClick={() => triggerAiImproveBullet(expIdx, bulletIdx)}
                                  className="p-1 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-md transition flex items-center justify-center shrink-0"
                                  title="Gemini Enhance Bullet"
                                >
                                  <Sparkles className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const nextB = exp.description.filter((_, idx) => idx !== bulletIdx);
                                    updateListItem('experience', expIdx, { description: nextB });
                                  }}
                                  className="p-1 text-slate-400 hover:text-rose-500 rounded-md hover:bg-rose-50 flex items-center justify-center shrink-0"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => addListItem('experience')}
                      className="w-full py-2 border border-dashed border-slate-200 hover:border-blue-300 text-xs text-slate-600 hover:text-blue-600 rounded-xl transition font-semibold"
                    >
                      + Add Work History Position
                    </button>
                  </div>
                )}
              </div>

              {/* SECTION 4: Education */}
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm bg-white">
                <button
                  onClick={() => setOpenSection(openSection === 'education' ? '' : 'education')}
                  className="w-full px-4 py-3.5 flex items-center justify-between bg-slate-50 hover:bg-slate-50/80 transition"
                  id="accordion-trigger-education"
                >
                  <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Education History
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openSection === 'education' ? 'rotate-180' : ''}`} />
                </button>

                {openSection === 'education' && (
                  <div className="p-4 space-y-4 border-t border-slate-100" id="section-education">
                    {activeResume.education.map((edu, eduIdx) => (
                      <div key={edu.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 space-y-3 relative group/edu">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-500 font-mono">School #{eduIdx + 1}</span>
                          <button
                            type="button"
                            onClick={() => deleteListItem('education', eduIdx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={edu.institution}
                            onChange={(e) => updateListItem('education', eduIdx, { institution: e.target.value })}
                            placeholder="Institution (e.g. Stanford)"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                          <input
                            type="text"
                            value={edu.degree}
                            onChange={(e) => updateListItem('education', eduIdx, { degree: e.target.value })}
                            placeholder="Degree (e.g. M.S.)"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={edu.studyField}
                            onChange={(e) => updateListItem('education', eduIdx, { studyField: e.target.value })}
                            placeholder="Field of Study"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                          <input
                            type="text"
                            value={edu.score}
                            onChange={(e) => updateListItem('education', eduIdx, { score: e.target.value })}
                            placeholder="GPA / Score (e.g. 3.8/4.0)"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={edu.startDate}
                            onChange={(e) => updateListItem('education', eduIdx, { startDate: e.target.value })}
                            placeholder="Start Date"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                          <input
                            type="text"
                            value={edu.endDate}
                            onChange={(e) => updateListItem('education', eduIdx, { endDate: e.target.value })}
                            placeholder="End Date"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => addListItem('education')}
                      className="w-full py-2 border border-dashed border-slate-200 hover:border-blue-300 text-xs text-slate-600 hover:text-blue-600 rounded-xl transition font-semibold"
                    >
                      + Add Education Record
                    </button>
                  </div>
                )}
              </div>

              {/* SECTION 5: Core Skills */}
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm bg-white">
                <button
                  onClick={() => setOpenSection(openSection === 'skills' ? '' : 'skills')}
                  className="w-full px-4 py-3.5 flex items-center justify-between bg-slate-50 hover:bg-slate-50/80 transition"
                  id="accordion-trigger-skills"
                >
                  <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Skills & Technologies
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openSection === 'skills' ? 'rotate-180' : ''}`} />
                </button>

                {openSection === 'skills' && (
                  <div className="p-4 space-y-4 border-t border-slate-100" id="section-skills">
                    <div className="flex justify-between items-center bg-blue-50/50 p-3 rounded-xl border border-blue-100">
                      <span className="text-[10px] text-blue-800 leading-normal font-medium max-w-[200px]">
                        Need custom keyword suggestions matching your industry?
                      </span>
                      <button
                        type="button"
                        disabled={aiLoading.skills}
                        onClick={triggerAiSkills}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-bold rounded-lg transition"
                      >
                        <Sparkles className="w-3 h-3 text-white" />
                        {aiLoading.skills ? 'Scanning...' : 'Gemini Suggest'}
                      </button>
                    </div>

                    <div className="space-y-2">
                      {activeResume.skills.map((skill, idx) => (
                        <div key={skill.id} className="flex gap-2 items-center">
                          <input
                            type="text"
                            value={skill.name}
                            onChange={(e) => updateListItem('skills', idx, { name: e.target.value })}
                            className="flex-1 bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
                            placeholder="Skill Name (e.g. React)"
                          />
                          <select
                            value={skill.level}
                            onChange={(e) => updateListItem('skills', idx, { level: e.target.value })}
                            className="bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs"
                          >
                            <option value="Expert">Expert</option>
                            <option value="Intermediate">Intermediate</option>
                            <option value="Beginner">Beginner</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => deleteListItem('skills', idx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addListItem('skills')}
                      className="w-full py-2 border border-dashed border-slate-200 hover:border-blue-300 text-xs text-slate-600 hover:text-blue-600 rounded-xl transition font-semibold"
                    >
                      + Add Manual Skill Card
                    </button>
                  </div>
                )}
              </div>

              {/* SECTION 6: Projects */}
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm bg-white">
                <button
                  onClick={() => setOpenSection(openSection === 'projects' ? '' : 'projects')}
                  className="w-full px-4 py-3.5 flex items-center justify-between bg-slate-50 hover:bg-slate-50/80 transition"
                  id="accordion-trigger-projects"
                >
                  <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Key Projects
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openSection === 'projects' ? 'rotate-180' : ''}`} />
                </button>

                {openSection === 'projects' && (
                  <div className="p-4 space-y-4 border-t border-slate-100" id="section-projects">
                    {activeResume.projects.map((proj, projIdx) => (
                      <div key={proj.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 space-y-3 relative">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-bold text-slate-500 font-mono">Project #{projIdx + 1}</span>
                          <button
                            type="button"
                            onClick={() => deleteListItem('projects', projIdx)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            value={proj.name}
                            onChange={(e) => updateListItem('projects', projIdx, { name: e.target.value })}
                            placeholder="Project Name"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                          <input
                            type="text"
                            value={proj.link}
                            onChange={(e) => updateListItem('projects', projIdx, { link: e.target.value })}
                            placeholder="Project URL"
                            className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                        </div>

                        <textarea
                          value={proj.description}
                          onChange={(e) => updateListItem('projects', projIdx, { description: e.target.value })}
                          placeholder="Briefly describe what you built, impact, scale..."
                          rows={2}
                          className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs leading-relaxed"
                        />

                        <input
                          type="text"
                          value={proj.technologies ? proj.technologies.join(', ') : ''}
                          onChange={(e) => updateListItem('projects', projIdx, { technologies: e.target.value.split(',').map(s => s.trim()) })}
                          placeholder="Technologies Used (comma separated)"
                          className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
                        />
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => addListItem('projects')}
                      className="w-full py-2 border border-dashed border-slate-200 hover:border-blue-300 text-xs text-slate-600 hover:text-blue-600 rounded-xl transition font-semibold"
                    >
                      + Add Key Project
                    </button>
                  </div>
                )}
              </div>

              {/* SECTION 7: Certificates & Achievements */}
              <div className="border border-slate-100 rounded-xl overflow-hidden shadow-sm bg-white">
                <button
                  onClick={() => setOpenSection(openSection === 'certificates' ? '' : 'certificates')}
                  className="w-full px-4 py-3.5 flex items-center justify-between bg-slate-50 hover:bg-slate-50/80 transition"
                  id="accordion-trigger-certificates"
                >
                  <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500" />
                    Certificates & Awards
                  </span>
                  <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${openSection === 'certificates' ? 'rotate-180' : ''}`} />
                </button>

                {openSection === 'certificates' && (
                  <div className="p-4 space-y-4 border-t border-slate-100" id="section-certificates">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-400 uppercase font-mono">Certificates</span>
                      </div>
                      {activeResume.certificates.map((cert, idx) => (
                        <div key={cert.id} className="p-3 border border-slate-100 rounded-xl bg-slate-50/50 space-y-2 relative">
                          <button
                            type="button"
                            onClick={() => deleteListItem('certificates', idx)}
                            className="absolute top-2 right-2 text-slate-400 hover:text-rose-600"
                          >
                            ✕
                          </button>
                          <input
                            type="text"
                            value={cert.name}
                            onChange={(e) => updateListItem('certificates', idx, { name: e.target.value })}
                            placeholder="Certificate Name"
                            className="w-full bg-white border border-slate-200 rounded-lg p-2 text-xs"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={cert.issuer}
                              onChange={(e) => updateListItem('certificates', idx, { issuer: e.target.value })}
                              placeholder="Issuer"
                              className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                            />
                            <input
                              type="text"
                              value={cert.date}
                              onChange={(e) => updateListItem('certificates', idx, { date: e.target.value })}
                              placeholder="Date"
                              className="bg-white border border-slate-200 rounded-lg p-2 text-xs"
                            />
                          </div>
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addListItem('certificates')}
                        className="w-full py-1.5 border border-dashed border-slate-200 text-xs text-slate-500 rounded-xl hover:text-blue-600 hover:border-blue-200 transition"
                      >
                        + Add Certificate
                      </button>
                    </div>
                  </div>
                )}
              </div>

            </div>
          )}

          {activeTab === 'theme' && (
            <div className="p-6 space-y-6">
              <h3 className="font-bold text-slate-900 text-sm">Theme Customization</h3>
              
              {/* Template Style Selector */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Select Resume Template</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'minimal', name: 'Minimal' },
                    { id: 'professional', name: 'Professional Core' },
                    { id: 'creative', name: 'Creative Column' },
                    { id: 'developer', name: 'Tech Developer' },
                    { id: 'google', name: 'Google Style' },
                    { id: 'dark', name: 'Premium Dark' }
                  ].map((temp) => (
                    <button
                      key={temp.id}
                      onClick={() => updateActiveResume({ templateId: temp.id })}
                      className={`p-3 text-left border rounded-xl text-xs font-semibold transition ${
                        activeResume.templateId === temp.id 
                          ? 'border-blue-600 bg-blue-50 text-blue-900' 
                          : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                      }`}
                      id={`builder-template-select-${temp.id}`}
                    >
                      {temp.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Theme Colors */}
              <div className="space-y-3">
                <label className="text-xs font-semibold text-slate-600">Primary Color Theme</label>
                <div className="flex gap-2">
                  {[
                    { hex: '#0f172a', name: 'Slate' },
                    { hex: '#1e3a8a', name: 'Navy' },
                    { hex: '#111827', name: 'Charcoal' },
                    { hex: '#047857', name: 'Emerald' },
                    { hex: '#6366f1', name: 'Indigo' },
                    { hex: '#7c3aed', name: 'Purple' }
                  ].map((color) => (
                    <button
                      key={color.hex}
                      onClick={() => updateActiveResume({ theme: { ...activeResume.theme, primaryColor: color.hex } })}
                      className="w-8 h-8 rounded-full border border-slate-200 shadow-sm relative shrink-0 transition hover:scale-105"
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    >
                      {activeResume.theme.primaryColor === color.hex && (
                        <span className="absolute inset-0 flex items-center justify-center text-white font-bold text-xs">✓</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              {/* Fonts */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Font Family</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'sans', name: 'Clean Sans' },
                    { id: 'serif', name: 'Editorial Serif' },
                    { id: 'mono', name: 'Technical Mono' }
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => updateActiveResume({ theme: { ...activeResume.theme, font: f.id } })}
                      className={`p-2.5 border text-xs rounded-xl font-medium transition ${
                        activeResume.theme.font === f.id 
                          ? 'border-blue-600 bg-blue-50 text-blue-950 font-bold' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Sizes */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Text Sizing Scale</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'sm', name: 'Compact' },
                    { id: 'md', name: 'Normal' },
                    { id: 'lg', name: 'Spacious' }
                  ].map((sz) => (
                    <button
                      key={sz.id}
                      onClick={() => updateActiveResume({ theme: { ...activeResume.theme, fontSize: sz.id } })}
                      className={`p-2.5 border text-xs rounded-xl font-medium transition ${
                        activeResume.theme.fontSize === sz.id 
                          ? 'border-blue-600 bg-blue-50 text-blue-950 font-bold' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      {sz.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Margins */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Page Margins</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'narrow', name: 'Narrow' },
                    { id: 'normal', name: 'Normal' },
                    { id: 'wide', name: 'Wide' }
                  ].map((m) => (
                    <button
                      key={m.id}
                      onClick={() => updateActiveResume({ theme: { ...activeResume.theme, margins: m.id } })}
                      className={`p-2.5 border text-xs rounded-xl font-medium transition ${
                        activeResume.theme.margins === m.id 
                          ? 'border-blue-600 bg-blue-50 text-blue-950 font-bold' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600'
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'ats' && (
            <div className="p-6 space-y-6">
              <div className="space-y-2">
                <h3 className="font-bold text-slate-900 text-sm">ATS Keyword Scanner</h3>
                <p className="text-xs text-slate-400 leading-normal">
                  Paste the job description of your target role. Gemini will scan your resume, compute matching percentage, flag missing keywords, and suggest layout/text optimizations.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-600 uppercase">Target Job Description</label>
                <textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  rows={8}
                  placeholder="Paste the full job post requirements, skills, and technologies here..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 font-mono"
                  id="textarea-job-desc"
                />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={runATSScoring}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold text-xs rounded-xl shadow-md flex items-center justify-center gap-2 transition"
                id="btn-run-ats-scan"
              >
                {loading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Cpu className="w-4 h-4" />
                    Scan & Optimize Match Score
                  </>
                )}
              </button>

              {/* ATS scoring output dashboard */}
              {atsResult && (
                <div className="p-4 rounded-xl border border-blue-100 bg-blue-50/20 space-y-4" id="ats-scan-results">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-700">ATS Match Ranking</span>
                    <span className="font-extrabold text-lg text-blue-700">{atsResult.score}%</span>
                  </div>

                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full transition-all duration-500" style={{ width: `${atsResult.score}%` }} />
                  </div>

                  {atsResult.missingKeywords && atsResult.missingKeywords.length > 0 && (
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Missing Technologies & Keywords</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {atsResult.missingKeywords.map((kw, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 text-[10px] font-bold border border-rose-100">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {atsResult.keywordDensity && atsResult.keywordDensity.length > 0 && (
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Matching Density Checked</h4>
                      <div className="flex flex-wrap gap-1.5">
                        {atsResult.keywordDensity.map((kd, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 text-[10px] font-medium border border-emerald-100">
                            {kd.keyword} (x{kd.count})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {atsResult.improvements && atsResult.improvements.length > 0 && (
                    <div className="space-y-1.5">
                      <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Actionable Optimization Steps</h4>
                      <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4 leading-relaxed">
                        {atsResult.improvements.map((imp, idx) => (
                          <li key={idx}>{imp}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

        </aside>

        {/* Right Preview Column (Render live document) */}
        <section className="flex-1 bg-slate-100 p-8 flex flex-col overflow-y-auto items-center relative select-none">
          
          {/* Zoom controls bar */}
          <div className="absolute top-4 right-4 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-sm flex items-center gap-3 z-20 shrink-0">
            <button
              onClick={() => setZoom(Math.max(50, zoom - 10))}
              className="p-1 hover:bg-slate-100 rounded text-slate-500"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-bold text-slate-500 font-mono w-8 text-center">{zoom}%</span>
            <button
              onClick={() => setZoom(Math.min(150, zoom + 10))}
              className="p-1 hover:bg-slate-100 rounded text-slate-500"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {/* Actual resume page container */}
          <div 
            className="transition-transform duration-200 origin-top shadow-xl shadow-slate-200/50"
            style={{ transform: `scale(${zoom / 100})` }}
          >
            <ResumePreview resume={activeResume} />
          </div>

        </section>

      </div>
    </div>
  );
}
