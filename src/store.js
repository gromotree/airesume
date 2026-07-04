import { create } from 'zustand';
import { api } from './services/api.js';

export const useAppStore = create((set, get) => ({
  user: null,
  resumes: [],
  activeResume: null,
  loading: false,
  isAuthenticating: true,
  toasts: [],
  adminStats: null,

  // Toast utilities
  addToast: (message, type = 'info') => {
    const id = Math.random().toString(36).substr(2, 9);
    set((state) => ({
      toasts: [...state.toasts, { id, message, type }],
    }));
    setTimeout(() => {
      get().removeToast(id);
    }, 4000);
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  setUser: (user) => set({ user }),

  initializeAuth: async () => {
    set({ isAuthenticating: true });
    try {
      const { onAuthStateChanged } = await import('firebase/auth');
      const { auth } = await import('./lib/firebase.js');
      
      await new Promise((resolve) => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
          unsubscribe();
          if (firebaseUser) {
            try {
              let user = await api.auth.me();
              if (!user) {
                user = await api.auth.login(firebaseUser.email || '', firebaseUser.uid);
              }
              set({ user });
              if (user) {
                await get().fetchResumes();
              }
            } catch (err) {
              try {
                const user = await api.auth.login(firebaseUser.email || '', firebaseUser.uid);
                set({ user });
                if (user) {
                  await get().fetchResumes();
                }
              } catch (e) {
                set({ user: null });
              }
            }
          } else {
            set({ user: null });
          }
          resolve();
        });
      });
    } catch (err) {
      set({ user: null });
    } finally {
      set({ isAuthenticating: false });
    }
  },

  register: async (name, email, password) => {
    set({ loading: true });
    try {
      const { createUserWithEmailAndPassword, updateProfile } = await import('firebase/auth');
      const { auth } = await import('./lib/firebase.js');
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      if (userCredential.user) {
        await updateProfile(userCredential.user, { displayName: name });
        const user = await api.auth.register(name, email, userCredential.user.uid);
        set({ user });
        get().addToast(`Welcome aboard, ${name}! Account created.`, 'success');
      }
    } catch (err) {
      get().addToast(err.message || 'Registration failed', 'error');
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  login: async (email, password) => {
    set({ loading: true });
    try {
      const { signInWithEmailAndPassword } = await import('firebase/auth');
      const { auth } = await import('./lib/firebase.js');
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      if (userCredential.user) {
        const user = await api.auth.login(email, userCredential.user.uid);
        set({ user });
        get().addToast(`Welcome back, ${user.name}!`, 'success');
        await get().fetchResumes();
      }
    } catch (err) {
      get().addToast(err.message || 'Login failed', 'error');
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  loginWithGoogle: async () => {
    set({ loading: true });
    try {
      const { signInWithPopup, GoogleAuthProvider } = await import('firebase/auth');
      const { auth } = await import('./lib/firebase.js');
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      if (userCredential.user) {
        const firebaseUser = userCredential.user;
        const user = await api.auth.login(firebaseUser.email || '', firebaseUser.uid);
        set({ user });
        get().addToast(`Welcome back, ${user.name}!`, 'success');
        await get().fetchResumes();
      }
    } catch (err) {
      get().addToast(err.message || 'Google Sign-In failed', 'error');
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  logout: async () => {
    try {
      const { signOut } = await import('firebase/auth');
      const { auth } = await import('./lib/firebase.js');
      await signOut(auth);
    } catch (err) {
      console.error("Firebase signOut error", err);
    }
    api.auth.logout();
    set({ user: null, resumes: [], activeResume: null, adminStats: null });
    get().addToast('Logged out successfully', 'success');
  },

  upgradePlan: async (plan) => {
    try {
      const res = await api.auth.updateSubscription(plan);
      if (res.success && get().user) {
        set({ user: { ...get().user, subscription: plan } });
        get().addToast(`Plan updated to ${plan.toUpperCase()}!`, 'success');
      }
    } catch (err) {
      get().addToast(err.message || 'Failed to update subscription', 'error');
    }
  },

  // Resume functions
  fetchResumes: async () => {
    try {
      const resumes = await api.resume.all();
      set({ resumes });
    } catch (err) {
      console.error(err);
    }
  },

  fetchActiveResume: async (id) => {
    set({ loading: true });
    try {
      const resume = await api.resume.get(id);
      set({ activeResume: resume });
      return resume;
    } catch (err) {
      get().addToast(err.message || 'Failed to fetch resume', 'error');
      return null;
    } finally {
      set({ loading: false });
    }
  },

  createResume: async (title, templateId = 'minimal') => {
    set({ loading: true });
    try {
      const newResume = await api.resume.create(title, templateId);
      if (newResume) {
        set((state) => ({ resumes: [...state.resumes, newResume], activeResume: newResume }));
        get().addToast('Resume created successfully!', 'success');
        return newResume;
      }
      return null;
    } catch (err) {
      get().addToast(err.message || 'Failed to create resume', 'error');
      return null;
    } finally {
      set({ loading: false });
    }
  },

  updateActiveResume: (updates) => {
    set((state) => {
      if (!state.activeResume) return {};
      const nextActive = { ...state.activeResume, ...updates };
      return { activeResume: nextActive };
    });
  },

  saveActiveResume: async () => {
    const active = get().activeResume;
    if (!active) return;
    try {
      const updated = await api.resume.update(active.id, active);
      if (updated) {
        set((state) => ({
          activeResume: updated,
          resumes: state.resumes.map((r) => (r.id === updated.id ? updated : r)),
        }));
      }
    } catch (err) {
      get().addToast(err.message || 'Autosave failed', 'error');
    }
  },

  deleteResume: async (id) => {
    try {
      await api.resume.delete(id);
      set((state) => ({
        resumes: state.resumes.filter((r) => r.id !== id),
        activeResume: state.activeResume?.id === id ? null : state.activeResume,
      }));
      get().addToast('Resume deleted successfully', 'success');
    } catch (err) {
      get().addToast(err.message || 'Failed to delete resume', 'error');
    }
  },

  // AI & ATS Services
  generateSummary: async (params) => {
    set({ loading: true });
    try {
      const res = await api.ai.generateSummary(params);
      return res.summary;
    } catch (err) {
      get().addToast(err.message || 'Failed to generate summary', 'error');
      return '';
    } finally {
      set({ loading: false });
    }
  },

  improveBulletPoint: async (originalBullet, jobTitle) => {
    try {
      const res = await api.ai.improveBulletPoint(originalBullet, jobTitle);
      return res.variations;
    } catch (err) {
      get().addToast(err.message || 'Failed to enhance bullet point', 'error');
      return [];
    }
  },

  generateSkills: async (jobTitle) => {
    set({ loading: true });
    try {
      const res = await api.ai.generateSkills(jobTitle);
      const active = get().activeResume;
      if (active && res.skills) {
        const uniqueIncoming = res.skills.filter(
          (inSkill) => !active.skills.some((exist) => exist.name.toLowerCase() === inSkill.name.toLowerCase())
        );
        if (uniqueIncoming.length > 0) {
          const mapped = uniqueIncoming.map((s, idx) => ({
            id: 'skill_' + Math.random().toString(36).substr(2, 9) + '_' + idx,
            name: s.name,
            level: s.level,
            category: s.category,
          }));
          get().updateActiveResume({ skills: [...active.skills, ...mapped] });
          get().addToast(`Generated ${mapped.length} relevant skills!`, 'success');
          await get().saveActiveResume();
        } else {
          get().addToast('Skills list is already fully optimized with matching technologies!', 'info');
        }
      }
    } catch (err) {
      get().addToast(err.message || 'Failed to suggest skills', 'error');
    } finally {
      set({ loading: false });
    }
  },

  analyzeATS: async (resumeId, jobDescription) => {
    set({ loading: true });
    try {
      const analysis = await api.ai.analyzeATS(resumeId, jobDescription);
      get().addToast(`ATS Analysis complete! Match Score: ${analysis.score}%`, 'success');
      // Update local resume score
      const active = get().activeResume;
      if (active && active.id === resumeId) {
        set((state) => ({
          activeResume: { ...active, atsScore: analysis.score, atsFeedback: JSON.stringify(analysis) },
        }));
      }
      return analysis;
    } catch (err) {
      get().addToast(err.message || 'ATS Analysis failed', 'error');
      throw err;
    } finally {
      set({ loading: false });
    }
  },

  // Admin Services
  fetchAdminStats: async () => {
    set({ loading: true });
    try {
      const stats = await api.admin.getStats();
      set({ adminStats: stats });
    } catch (err) {
      get().addToast(err.message || 'Failed to fetch admin statistics', 'error');
    } finally {
      set({ loading: false });
    }
  },

  deleteUser: async (id) => {
    try {
      await api.admin.deleteUser(id);
      set((state) => {
        if (!state.adminStats) return {};
        return {
          adminStats: {
            ...state.adminStats,
            users: state.adminStats.users.filter((u) => u.id !== id),
          },
        };
      });
      get().addToast('User account deleted successfully', 'success');
    } catch (err) {
      get().addToast(err.message || 'Failed to delete user', 'error');
    }
  },
}));
