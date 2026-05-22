import axios from 'axios';

const API_BASE_URL = typeof window !== 'undefined'
  ? '/api/v1'  // Uses proxy/rewrites
  : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1');

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject Access Token on outgoing requests
api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('shopsphere_access_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Interceptor to handle expired tokens and auto-refresh sessions
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Check if error is 401 and request has not been retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      const refreshToken = typeof window !== 'undefined' 
        ? localStorage.getItem('shopsphere_refresh_token') 
        : null;
        
      if (refreshToken) {
        try {
          // Trigger refresh route
          const response = await axios.post(`${API_BASE_URL}/auth/refresh?refresh_token=${refreshToken}`);
          const { access_token } = response.data;
          
          if (typeof window !== 'undefined') {
            localStorage.setItem('shopsphere_access_token', access_token);
          }
          
          // Re-inject new token and retry the failed request
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
          return api(originalRequest);
        } catch (refreshError) {
          // Refresh token expired or invalid; log user out
          if (typeof window !== 'undefined') {
            localStorage.removeItem('shopsphere_access_token');
            localStorage.removeItem('shopsphere_refresh_token');
            // Dispatch a custom logout event or window reload to sync Zustand
            window.dispatchEvent(new Event('shopsphere_unauthorized'));
          }
          return Promise.reject(refreshError);
        }
      }
    }
    
    return Promise.reject(error);
  }
);
