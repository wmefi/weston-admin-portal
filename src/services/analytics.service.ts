import api from './api.config';

export interface DashboardCounts {
  doctors: {
    total: number;
    verified: number;
    unverified: number;
  };
  content: {
    articles: number;
    live_events: number;
    cases: number;
    videos: number;
  };
}

export interface DoctorsBySpeciality {
  id: number;
  name: string;
  description?: string;
  color?: string;
  logo?: string;
  doctors_count: number;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const analyticsService = {
  getDashboardCounts: async (): Promise<DashboardCounts | null> => {
    try {
      const response = await api.get<ApiResponse<DashboardCounts>>('/admin/analytics/dashboard');
      return response.data.data || null;
    } catch (error) {
      console.error('Error fetching dashboard counts:', error);
      return null;
    }
  },
  
  getDoctorsBySpeciality: async (): Promise<DoctorsBySpeciality[]> => {
    try {
      const response = await api.get<ApiResponse<DoctorsBySpeciality[]>>('/admin/analytics/doctors/speciality');
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching doctors by speciality:', error);
      return [];
    }
  }
}; 