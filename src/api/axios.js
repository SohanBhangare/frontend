import axios from 'axios';

export const API_BASE_URL = 'http://localhost:5000';

const API = axios.create({
  baseURL: `${API_BASE_URL}/api`,
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    const bearer = `Bearer ${token}`;

    // Axios v1 uses AxiosHeaders objects; `set` is the most reliable way.
    if (config.headers && typeof config.headers.set === 'function') {
      config.headers.set('Authorization', bearer);
    } else {
      config.headers = config.headers ?? {};
      if (config.headers.common) config.headers.common.Authorization = bearer;
      config.headers.Authorization = bearer;
    }
  }
  return config;
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      // Show backend auth error reason for quick debugging.
      // (Do NOT rely on this in production; later you can remove the log.)
      console.log('[auth-debug] 401 response:', {
        data: error?.response?.data,
        details: error?.response?.data?.details,
      });
      // During debugging: don't clear localStorage here.
      // The backend error details (console + server logs) will tell us what's wrong.
      // During debugging, don't auto-redirect. You'll stay on the page
      // and can read the backend error from the console.
    }
    return Promise.reject(error);
  }
);

export default API;