import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  FileText, Plus, ShieldCheck, Sparkles, LogOut, Trash2, 
  Share2, Edit3, Zap, BarChart3
} from 'lucide-react';
import { useAppStore } from '../store.js';

export default function Dashboard({ onEditResume, onOpenAdmin, onOpenShare }) {
  const { user, resumes, createResume, deleteResume, logout, upgradePlan } = useAppStore();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('minimal');
  const [showBilling, setShowBilling] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    
    const created = await createResume(newTitle, selectedTemplate);
    if (created) {
      setShowCreateModal(false);
      setNewTitle('');
      onEditResume(created.id);
    }
  };

  // Calculate ATS metrics
  const scoredResumes = resumes.filter(r => r.atsScore);
  const avgAtsScore = scoredResumes.length > 0 
    ? Math.round(scoredResumes.reduce((acc, r) => acc + (r.atsScore || 0), 0) / scoredResumes.length) 
    : 0;

  const highestAts = scoredResumes.length > 0 
    ? Math.max(...scoredResumes.map(r => r.atsScore || 0)) 
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Navigation Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-600 rounded-xl text-white">
              <FileText className="w-5 h-5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900">CV Craft AI</span>
          </div>

          <div className="flex items-center gap-4">
            {user?.role === 'admin' && (
              <button
                onClick={onOpenAdmin}
                className="px-3.5 py-1.5 border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 text-xs font-semibold rounded-xl transition"
                id="btn-admin-panel"
              >
                Admin Panel
              </button>
            )}

            <button
              onClick={() => setShowBilling(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-700 text-xs font-bold transition"
              id="btn-billing"
            >
              <Zap className="w-3.5 h-3.5 fill-blue-600 text-blue-600 animate-pulse" />
              {user?.subscription === 'pro' ? 'Pro Plan' : user?.subscription === 'enterprise' ? 'Enterprise' : 'Free Trial'}
            </button>

            <div className="h-4 w-[1px] bg-slate-200" />

            <div className="text-right hidden sm:block">
              <div className="text-sm font-semibold text-slate-800">{user?.name}</div>
              <div className="text-[10px] text-slate-400 font-mono">{user?.email}</div>
            </div>

            <button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
              title="Logout"
              id="btn-logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Welcome back, {user?.name}!</h2>
            <p className="text-sm text-slate-500 mt-1">
              Create, optimize, and share resumes crafted with the power of Gemini 3.5.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-lg shadow-blue-500/15 transition-all hover:shadow-blue-500/20 active:scale-[0.98]"
            id="btn-create-resume-trigger"
          >
            <Plus className="w-4 h-4" />
            Create New CV
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1 */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Total Resumes</span>
              <h3 className="text-3xl font-extrabold text-slate-900">{resumes.length}</h3>
            </div>
            <div className="p-3 bg-blue-50 rounded-xl text-blue-600">
              <FileText className="w-6 h-6" />
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Avg ATS score</span>
              <h3 className="text-3xl font-extrabold text-slate-900">
                {avgAtsScore > 0 ? `${avgAtsScore}%` : 'N/A'}
              </h3>
            </div>
            <div className={`p-3 rounded-xl ${avgAtsScore > 75 ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
              <BarChart3 className="w-6 h-6" />
            </div>
          </div>

          {/* Card 3 */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Max ATS Match</span>
              <h3 className="text-3xl font-extrabold text-slate-900">
                {highestAts > 0 ? `${highestAts}%` : 'N/A'}
              </h3>
            </div>
            <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
              <FileText className="w-6 h-6" />
            </div>
          </div>

          {/* Card 4 */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">AI Token Quota</span>
              <h3 className="text-2xl font-extrabold text-slate-900">Unlimited</h3>
            </div>
            <div className="p-3 bg-amber-50 rounded-xl text-amber-500">
              <Sparkles className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Resumes Grid / Charts Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Saved Resumes Column (Left 2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">Your Resumes</h3>
            
            {resumes.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 border-dashed p-12 text-center flex flex-col items-center justify-center space-y-4">
                <div className="p-4 bg-slate-50 text-slate-400 rounded-full">
                  <FileText className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="font-semibold text-slate-800">No resumes found</h4>
                  <p className="text-sm text-slate-400 mt-1 max-w-sm">
                    Create your first professional resume using our AI-assisted builder and ATS scanner.
                  </p>
                </div>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition"
                >
                  Create Resume Now
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {resumes.map((resume) => (
                  <motion.div
                    key={resume.id}
                    layout
                    className="bg-white rounded-2xl border border-slate-200/80 hover:border-slate-300 p-5 shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all group"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-bold text-slate-800 text-sm group-hover:text-blue-600 transition truncate flex-1">
                          {resume.title}
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 uppercase tracking-wide">
                          {resume.templateId}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Updated {new Date(resume.updatedAt).toLocaleDateString()}
                      </p>

                      {/* Display ATS badge */}
                      {resume.atsScore ? (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold mt-2.5 border border-emerald-100">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          ATS Score: {resume.atsScore}%
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-50 text-slate-400 text-[10px] font-medium mt-2.5 border border-slate-200/50">
                          <BarChart3 className="w-3.5 h-3.5" />
                          ATS Scan Pending
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 gap-2">
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => onEditResume(resume.id)}
                          className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Edit Resume"
                          id={`btn-edit-${resume.id}`}
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onOpenShare(resume.id)}
                          className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                          title="Share / Export"
                          id={`btn-share-${resume.id}`}
                        >
                          <Share2 className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        onClick={() => {
                          if (confirm('Are you sure you want to delete this resume?')) {
                            deleteResume(resume.id);
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                        title="Delete Resume"
                        id={`btn-delete-${resume.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Analytics & Activity Column */}
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center justify-between">
                ATS Progress Analytics
                <BarChart3 className="w-4 h-4 text-slate-400" />
              </h3>

              {/* Precise SVG Mini Chart */}
              <div className="h-28 flex items-end justify-between gap-1 px-2 pt-2 bg-slate-50 rounded-xl relative">
                {/* Horizontal scale markers */}
                <div className="absolute left-2 top-2 text-[8px] text-slate-400 font-mono">100%</div>
                <div className="absolute left-2 top-14 text-[8px] text-slate-400 font-mono">50%</div>

                {[45, 60, 52, 70, 85, 92].map((val, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-1 h-full justify-end group">
                    <div className="text-[9px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition duration-150 absolute -translate-y-5 bg-white px-1 py-0.5 rounded border border-slate-200">
                      {val}%
                    </div>
                    <div 
                      className={`w-full rounded-t-sm transition-all duration-300 ${idx === 5 ? 'bg-blue-600' : 'bg-blue-400 hover:bg-blue-500'}`}
                      style={{ height: `${val}%` }}
                    />
                    <span className="text-[8px] font-mono text-slate-400 uppercase tracking-wider mb-1">
                      {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'][idx]}
                    </span>
                  </div>
                ))}
              </div>

              <div className="text-xs text-slate-500 leading-normal bg-slate-50 p-3 rounded-xl flex gap-2">
                <Sparkles className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                <span>
                  Resumes optimized with <strong>Gemini suggestions</strong> average an ATS ranking score of <strong>88%</strong>.
                </span>
              </div>
            </div>

            {/* Template Selection Box */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">CV Templates Ready</h4>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {['Minimalist Style', 'Professional Core', 'Developer Grid', 'Creative Columns', 'Google Serif', 'Gradient Bold'].map((t, i) => (
                  <div key={i} className="p-2 border border-slate-100 rounded-lg bg-slate-50/50 font-medium text-slate-600 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* CREATE RESUME MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-6 shadow-2xl relative space-y-4 font-sans"
            id="create-resume-modal"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Create New Resume</h3>
              <button 
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg hover:bg-slate-50"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-600">Resume Title</label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Senior Backend Engineer - Alex Rivera"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  id="input-new-resume-title"
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600">Choose Starting Template</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'minimal', name: 'Minimalist' },
                    { id: 'professional', name: 'Professional' },
                    { id: 'creative', name: 'Creative' },
                    { id: 'developer', name: 'Developer Grid' },
                    { id: 'google', name: 'Google Style' },
                    { id: 'dark', name: 'Creative Dark' }
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTemplate(t.id)}
                      className={`p-3 text-left border rounded-xl text-xs font-medium transition ${
                        selectedTemplate === t.id 
                          ? 'border-blue-600 bg-blue-50 text-blue-900' 
                          : 'border-slate-200 hover:border-slate-300 bg-white text-slate-600'
                       }`}
                      id={`template-select-${t.id}`}
                    >
                      {t.name}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-lg transition"
                id="btn-confirm-create-resume"
              >
                Create Resume
              </button>
            </form>
          </motion.div>
        </div>
      )}

      {/* BILLING / MOCK SUBSCRIPTION UPGRADE MODAL */}
      {showBilling && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl border border-slate-200 max-w-2xl w-full p-6 shadow-2xl space-y-6 font-sans relative"
            id="billing-modal"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Choose Your Subscription</h3>
                <p className="text-xs text-slate-400 mt-1">Select the tier that best fits your job search journey.</p>
              </div>
              <button 
                onClick={() => setShowBilling(false)}
                className="text-slate-400 hover:text-slate-600 font-bold p-1 rounded-lg hover:bg-slate-50"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Free Plan */}
              <div className={`p-4 rounded-xl border flex flex-col justify-between h-72 ${user?.subscription === 'free' ? 'border-blue-500 bg-blue-50/20' : 'border-slate-200'}`}>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Free Trial</h4>
                  <div className="text-xl font-extrabold text-slate-900 mt-1">$0</div>
                  <p className="text-[10px] text-slate-400 mt-1">Perfect for a single, basic resume draft.</p>
                  <ul className="text-[10px] text-slate-500 space-y-1.5 mt-4">
                    <li>✓ 1 Active Resume</li>
                    <li>✓ Standard Layout</li>
                    <li>✕ AI Suggestion Limits</li>
                    <li>✕ ATS Match Analysis</li>
                  </ul>
                </div>
                <button
                  disabled={user?.subscription === 'free'}
                  onClick={() => upgradePlan('free')}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 disabled:bg-blue-100 disabled:text-blue-700 text-slate-700 text-xs font-semibold rounded-lg transition"
                >
                  {user?.subscription === 'free' ? 'Active Plan' : 'Select Free'}
                </button>
              </div>

              {/* Pro Plan */}
              <div className={`p-4 rounded-xl border flex flex-col justify-between h-72 relative overflow-hidden ${user?.subscription === 'pro' ? 'border-blue-500 bg-blue-50/20' : 'border-slate-200 shadow-md'}`}>
                <div className="absolute top-0 right-0 bg-blue-600 text-white font-bold text-[8px] uppercase px-2 py-0.5 rounded-bl">Best Value</div>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm flex items-center gap-1">
                    Pro Builder
                    <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  </h4>
                  <div className="text-xl font-extrabold text-slate-900 mt-1">$12<span className="text-xs text-slate-400 font-normal">/mo</span></div>
                  <p className="text-[10px] text-slate-400 mt-1">Full access to automated AI features and ATS scanners.</p>
                  <ul className="text-[10px] text-slate-500 space-y-1.5 mt-4">
                    <li>✓ Unlimited Resumes</li>
                    <li>✓ Unlock All 10 Templates</li>
                    <li>✓ Unlimited Gemini 3.5 AI</li>
                    <li>✓ Core ATS Scoring Scan</li>
                  </ul>
                </div>
                <button
                  disabled={user?.subscription === 'pro'}
                  onClick={() => upgradePlan('pro')}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:bg-blue-100 disabled:text-blue-700 text-white text-xs font-semibold rounded-lg transition"
                >
                  {user?.subscription === 'pro' ? 'Active Plan' : 'Select Pro'}
                </button>
              </div>

              {/* Enterprise Plan */}
              <div className={`p-4 rounded-xl border flex flex-col justify-between h-72 ${user?.subscription === 'enterprise' ? 'border-blue-500 bg-blue-50/20' : 'border-slate-200'}`}>
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Enterprise</h4>
                  <div className="text-xl font-extrabold text-slate-900 mt-1">$49<span className="text-xs text-slate-400 font-normal">/mo</span></div>
                  <p className="text-[10px] text-slate-400 mt-1">Premium support for recruiting agencies.</p>
                  <ul className="text-[10px] text-slate-500 space-y-1.5 mt-4">
                    <li>✓ Premium custom layouts</li>
                    <li>✓ Human writing review</li>
                    <li>✓ 24/7 Priority support</li>
                    <li>✓ Admin Logs & Audit</li>
                  </ul>
                </div>
                <button
                  disabled={user?.subscription === 'enterprise'}
                  onClick={() => upgradePlan('enterprise')}
                  className="w-full py-2 bg-slate-800 hover:bg-slate-900 disabled:opacity-50 disabled:bg-blue-100 disabled:text-blue-700 text-white text-xs font-semibold rounded-lg transition"
                >
                  {user?.subscription === 'enterprise' ? 'Active Plan' : 'Upgrade'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
