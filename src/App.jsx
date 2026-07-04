import { useEffect, useState } from 'react';
import { useAppStore } from './store.js';
import Auth from './components/Auth.jsx';
import Dashboard from './components/Dashboard.jsx';
import ResumeBuilder from './components/ResumeBuilder.jsx';
import AdminPanel from './components/AdminPanel.jsx';
import ShareView from './components/ShareView.jsx';
import Notifications from './components/Notifications.jsx';

export default function App() {
  const { user, initializeAuth, isAuthenticating, fetchResumes } = useAppStore();
  
  // Tab-based lightweight robust state routing (highly secure inside developer iframe containers)
  const [currentView, setCurrentView] = useState('dashboard');
  const [editingResumeId, setEditingResumeId] = useState(null);
  
  // Custom public URL detection (e.g. /share/resume_123)
  const [sharedResumeId, setSharedResumeId] = useState(null);

  useEffect(() => {
    // Check if URL indicates a public share path
    const path = window.location.pathname;
    const match = path.match(/^\/share\/([a-zA-Z0-9_-]+)/);
    if (match && match[1]) {
      setSharedResumeId(match[1]);
    }
  }, []);

  useEffect(() => {
    // Auto-login session on start
    initializeAuth();
  }, [initializeAuth]);

  useEffect(() => {
    if (user) {
      // Load user's saved resumes immediately on auth success
      fetchResumes();
    }
  }, [user, fetchResumes]);

  // Loading Splash Screen
  if (isAuthenticating) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-slate-200 border-t-blue-600 rounded-full animate-spin" />
        <span className="text-xs text-slate-400 mt-4 font-bold tracking-widest font-mono uppercase">CV Craft Engine Loading...</span>
      </div>
    );
  }

  // RENDER SHARE VIEW IF TRIGGERED PUBLICLY
  if (sharedResumeId) {
    return (
      <>
        <ShareView 
          resumeId={sharedResumeId} 
          onBackToDashboard={user ? () => setSharedResumeId(null) : undefined} 
        />
        <Notifications />
      </>
    );
  }

  // RENDER AUTH CARD IF NOT LOGGED IN
  if (!user) {
    return (
      <>
        <Auth />
        <Notifications />
      </>
    );
  }

  // RENDER MAIN APPLICATION VIEWPORTS
  return (
    <>
      {currentView === 'dashboard' && (
        <Dashboard
          onEditResume={(id) => {
            setEditingResumeId(id);
            setCurrentView('builder');
          }}
          onOpenAdmin={() => setCurrentView('admin')}
          onOpenShare={(id) => {
            // Put shareId in path/state to open view
            setSharedResumeId(id);
          }}
        />
      )}

      {currentView === 'builder' && editingResumeId && (
        <ResumeBuilder
          onBack={() => {
            setEditingResumeId(null);
            setCurrentView('dashboard');
          }}
        />
      )}

      {currentView === 'admin' && (
        <AdminPanel
          onBack={() => setCurrentView('dashboard')}
        />
      )}

      {/* Floating alert notifications */}
      <Notifications />
    </>
  );
}
