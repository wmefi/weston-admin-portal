import api from './api.config';

export interface LoginCredentials {
  email: string;
  password: string;
}

interface ApiResponse {
  status: string;
  message: string;
  data: {
    admin: {
      id: number;
      email: string;
      name: string;
      created_at: string;
      updated_at: string;
    };
    token: string;
    token_type: string;
  };
}

export interface LoginResponse {
  admin: {
    id: number;
    email: string;
    name: string;
  };
  token: string;
}

export const authService = {
  login: async (credentials: LoginCredentials): Promise<LoginResponse> => {
    try {
      const response = await api.post<ApiResponse>('/admin/login', credentials);
      console.log('Login API Response:', response.data);
      
      // Check if response has expected structure
      if (response.data.status === 'success' && response.data.data && response.data.data.token) {
        const { admin, token } = response.data.data;
        
        // Store the raw token
        localStorage.setItem('admin_token', token);
        console.log('Token stored successfully');
        
        // Store the admin info
        localStorage.setItem('admin_user', JSON.stringify(admin));
        console.log('Admin user data stored:', admin);
        
        return {
          admin,
          token
        };
      }
      
      throw new Error('Invalid response format');
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = '/login';
  },

  isAuthenticated: (): boolean => {
    const token = localStorage.getItem('admin_token');
    console.log('Auth check - token exists:', !!token);
    return !!token;
  },
}; 