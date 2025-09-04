import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Create axios instance with base configuration
const api = axios.create({
  baseURL,
  headers: {
    'Accept': 'application/json',
  },
  withCredentials: false, // Set to true if your API uses cookies
});

// Add a request interceptor to add the auth token
api.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem('admin_token');
      
      if (token && token.length > 10) {
        // Format the token with Bearer prefix
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      // Only add Content-Type if it's not multipart/form-data
      // Axios will automatically set the correct content-type with boundary for multipart/form-data
      if (!config.headers['Content-Type'] && !config.data?.toString().includes('FormData')) {
        config.headers['Content-Type'] = 'application/json';
      }
      
      // For debugging file uploads
      if (config.data instanceof FormData) {
        console.log('Sending FormData request');
        
        // Don't manually set Content-Type for FormData requests
        if (config.headers['Content-Type']) {
          delete config.headers['Content-Type'];
        }
        
        // Log any file fields in FormData for debugging
        try {
          for (let [key, value] of (config.data as FormData).entries()) {
            if (value instanceof File) {
              console.log(`FormData contains file field "${key}":`, {
                name: value.name,
                type: value.type,
                size: value.size
              });
            } else {
              console.log(`FormData field "${key}"`, typeof value);
            }
          }
        } catch (err) {
          console.error('Error logging FormData:', err);
        }
      }
    } catch (error) {
      console.error('Error setting auth header:', error);
    }
    
    return config;
  },
  (error) => {
    console.error('Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Add a response interceptor to handle errors
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} for ${response.config.url}`);
    return response;
  },
  (error) => {
    console.error('API Error:', error.message);
    console.log('Error details:', error?.response?.data);
    
    if (error.response?.status === 401) {
      // Handle unauthorized access
      console.log('401 Unauthorized error detected, logging out');
      localStorage.removeItem('admin_token');
      localStorage.removeItem('admin_user');
      
      // Redirect to login only if not already on login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

export default api; 