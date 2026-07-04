const API_BASE = '/api';

function getHeaders() {
  const headers = {
    'Content-Type': 'application/json',
  };
  const token = localStorage.getItem('auth_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
}

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

async function request(url, options = {}) {
  const mergedOptions = {
    ...options,
    headers: {
      ...getHeaders(),
      ...options.headers,
    },
  };

  const response = await fetch(`${API_BASE}${url}`, mergedOptions);
  
  if (!response.ok) {
    let errorMsg = 'An unexpected error occurred';
    try {
      const data = await response.json();
      errorMsg = data.error || errorMsg;
    } catch (_) {
      // ignore
    }
    throw new ApiError(errorMsg, response.status);
  }

  if (response.status === 204) {
    return {};
  }

  return response.json();
}

export const api = {
  auth: {
    register: async (name, email, uid) => {
      const data = await request('/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, uid }),
      });
      localStorage.setItem('auth_token', data.token);
      return data.user;
    },
    login: async (email, uid) => {
      const data = await request('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, uid }),
      });
      localStorage.setItem('auth_token', data.token);
      return data.user;
    },
    logout: () => {
      localStorage.removeItem('auth_token');
    },
    me: async () => {
      const token = localStorage.getItem('auth_token');
      if (!token) return null;
      try {
        return await request('/auth/me');
      } catch (err) {
        localStorage.removeItem('auth_token');
        return null;
      }
    },
    updateSubscription: async (plan) => {
      return request('/auth/subscription', {
        method: 'POST',
        body: JSON.stringify({ plan }),
      });
    },
  },

  resume: {
    all: async () => {
      return request('/resume/all');
    },
    get: async (id) => {
      return request(`/resume/${id}`);
    },
    create: async (title, templateId) => {
      return request('/resume/create', {
        method: 'POST',
        body: JSON.stringify({ title, templateId }),
      });
    },
    update: async (id, updates) => {
      return request(`/resume/update/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
    },
    delete: async (id) => {
      return request(`/resume/delete/${id}`, {
        method: 'DELETE',
      });
    },
  },

  ai: {
    generateSummary: async (params) => {
      return request('/ai/summary', {
        method: 'POST',
        body: JSON.stringify(params),
      });
    },
    improveBulletPoint: async (originalBullet, jobTitle) => {
      return request('/ai/improve', {
        method: 'POST',
        body: JSON.stringify({ originalBullet, jobTitle }),
      });
    },
    generateSkills: async (jobTitle) => {
      return request('/ai/skills', {
        method: 'POST',
        body: JSON.stringify({ jobTitle }),
      });
    },
    analyzeATS: async (resumeId, jobDescription) => {
      return request('/ai/ats', {
        method: 'POST',
        body: JSON.stringify({ resumeId, jobDescription }),
      });
    },
  },

  admin: {
    getStats: async () => {
      return request('/admin/stats');
    },
    deleteUser: async (id) => {
      return request(`/admin/users/${id}`, {
        method: 'DELETE',
      });
    },
  },
};
