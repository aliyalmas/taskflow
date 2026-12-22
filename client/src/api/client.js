import axios from 'axios';
import toast from 'react-hot-toast';

const TOKEN_KEY = 'taskflow_token';
const USER_KEY = 'taskflow_user';

const baseRoot = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');

const api = axios.create({
  baseURL: `${baseRoot}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

let unauthorizedHandler = null;
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

// Track slow requests (> 3s) to show a single "Waking up the server..." toast
let pendingSlowToasts = 0;
const WAKING_TOAST_ID = 'server-waking-toast';

function clearSlowTimer(config) {
  if (config?._slowTimer) {
    clearTimeout(config._slowTimer);
    config._slowTimer = null;
  }
  if (config?._didTriggerSlowToast) {
    config._didTriggerSlowToast = false;
    pendingSlowToasts = Math.max(0, pendingSlowToasts - 1);
    if (pendingSlowToasts === 0) {
      toast.dismiss(WAKING_TOAST_ID);
    }
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  config._slowTimer = setTimeout(() => {
    config._didTriggerSlowToast = true;
    pendingSlowToasts += 1;
    toast.loading('Waking up the server, this can take up to a minute…', {
      id: WAKING_TOAST_ID,
    });
  }, 3000);

  return config;
});

api.interceptors.response.use(
  (response) => {
    clearSlowTimer(response.config);
    return response;
  },
  (error) => {
    clearSlowTimer(error.config);

    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      const isAuthAttempt = url.includes('/auth/login') || url.includes('/auth/register');
      if (!isAuthAttempt) {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        if (unauthorizedHandler) {
          unauthorizedHandler();
        } else if (window.location.pathname !== '/login') {
          window.location.assign('/login');
        }
      }
    }

    return Promise.reject(error);
  }
);

export { TOKEN_KEY, USER_KEY };
export default api;
