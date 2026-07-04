import { useEffect } from 'react';
import { ArrowLeft, Users, ShieldAlert, History, BarChart3, Trash2 } from 'lucide-react';
import { useAppStore } from '../store.js';

export default function AdminPanel({ onBack }) {
  const { adminStats, fetchAdminStats, deleteUser, loading } = useAppStore();

  useEffect(() => {
    fetchAdminStats();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      {/* Top Banner Header */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="p-2 hover:bg-slate-50 text-slate-500 hover:text-slate-950 rounded-xl transition"
              id="btn-admin-back"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="h-5 w-[1px] bg-slate-200" />
            <h2 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-rose-500 animate-pulse" />
              CV Craft Admin Management
            </h2>
          </div>
          <span className="text-[10px] font-mono bg-rose-50 text-rose-700 px-2.5 py-1 rounded-md font-bold uppercase">
            SuperAdmin Mode
          </span>
        </div>
      </nav>

      {/* Admin metrics dashboard */}
      <main className="max-w-7xl mx-auto px-4 py-8 space-y-8">
        
        {loading && !adminStats ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-8 h-8 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
            <span className="text-xs text-slate-400 font-bold">Retrieving Cloud DB Stats...</span>
          </div>
        ) : (
          adminStats && (
            <>
              {/* Metrics blocks */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">System Users</span>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">{adminStats.summary.totalUsers}</h3>
                  </div>
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">CV Databases</span>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">{adminStats.summary.totalResumes}</h3>
                  </div>
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                    <BarChart3 className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Paid Upgrades</span>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">{adminStats.summary.proSubscriptions}</h3>
                  </div>
                  <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">System ATS Mean</span>
                    <h3 className="text-2xl font-black text-slate-900 mt-1">{adminStats.summary.averageATS}%</h3>
                  </div>
                  <div className="p-3 bg-amber-50 text-amber-500 rounded-xl">
                    <History className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Splitscreen logs & users lists */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Users details */}
                <div className="lg:col-span-2 space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 tracking-wider uppercase font-mono">User Accounts Registry</h3>
                  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase tracking-wider font-mono font-bold text-[10px]">
                          <th className="p-4">Name</th>
                          <th className="p-4">Email Address</th>
                          <th className="p-4">Plan Tier</th>
                          <th className="p-4">Joined Date</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {adminStats.users.map((u) => (
                          <tr key={u.id} className="hover:bg-slate-50/50 transition">
                            <td className="p-4 font-bold text-slate-800">{u.name}</td>
                            <td className="p-4 font-mono text-slate-500">{u.email}</td>
                            <td className="p-4">
                              <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide ${
                                u.subscription !== 'free' ? 'bg-blue-50 text-blue-700' : 'bg-slate-100 text-slate-500'
                              }`}>
                                {u.subscription}
                              </span>
                            </td>
                            <td className="p-4 text-slate-400">{new Date(u.createdAt).toLocaleDateString()}</td>
                            <td className="p-4 text-right">
                              <button
                                onClick={() => {
                                  if (confirm(`Are you sure you want to permanently delete user: ${u.name}? This is irreversible.`)) {
                                    deleteUser(u.id);
                                  }
                                }}
                                className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition"
                                title="Delete Account"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Audit Logs Trail */}
                <div className="space-y-4">
                  <h3 className="text-sm font-bold text-slate-800 tracking-wider uppercase font-mono">Live Activity Logs</h3>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4 max-h-[460px] overflow-y-auto">
                    {adminStats.logs.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-6">No system activity logged yet.</p>
                    ) : (
                      <div className="space-y-4">
                        {adminStats.logs.map((log) => (
                          <div key={log.id} className="text-xs space-y-1 relative pl-4 border-l border-slate-200">
                            <div className="absolute w-1.5 h-1.5 rounded-full bg-blue-500 -left-[3.5px] top-1.5" />
                            <div className="flex items-center justify-between text-[10px]">
                              <span className="font-extrabold text-blue-600 font-mono tracking-wider">{log.action}</span>
                              <span className="text-slate-400 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</span>
                            </div>
                            <p className="text-slate-600 font-medium">{log.details}</p>
                            <span className="text-[9px] text-slate-400 font-mono block truncate">{log.userEmail}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </>
          )
        )}
      </main>
    </div>
  );
}
