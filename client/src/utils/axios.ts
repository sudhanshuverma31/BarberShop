/// <reference types="vite/client" />
import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  withCredentials: true,
});

api.interceptors.response.use(
   (response) => response,
   async (error) => {
    const originalRequest = error.config;
     
     if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const { data } = await axios.post(
          `${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        
        // Let Redux handle storing the new token if needed, or we just rely on cookies
        // We'll attach the new token to the headers
        api.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${data.accessToken}`;
        
        return api(originalRequest);
      } catch (err) {
        // If refresh fails, they need to log in again. Redux store should be cleared.
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);
