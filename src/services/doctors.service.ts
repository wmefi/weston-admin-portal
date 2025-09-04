import api from './api.config';

export interface Doctor {
  id: number;
  name: string;
  phone: string;
  email: string;
  profile_image: string;
  bio: string;
  experience_years: number;
  workplace: string;
  is_verified: number;
  created_at: string;
  updated_at: string;
  country?: string;
  state?: string;
  city?: string;
  country_code?: string;
  medical_registration_id?: string;
  medical_registration_country?: string;
  medical_registration_certificate?: string;
  higher_education?: string;
  is_demo?: boolean;
  follower_count?: number;
  following_count?: number;
  case_count?: number;
  specialities?: Array<{
    id: number;
    name: string;
    pivot?: {
      doctor_id: number;
      speciality_id: number;
    }
  }>;
}

export interface CreateDoctorData {
  name: string;
  phone: string;
  email: string;
  bio?: string;
  experience_years?: number;
  workplace?: string;
  is_verified?: boolean;
  profile_image?: File;
  specialities?: number[];
  country?: string;
  country_code?: string;
  state?: string;
  city?: string;
  medical_registration_id?: string;
  medical_registration_country?: string;
  medical_registration_certificate?: File;
  higher_education?: string;
  is_demo?: boolean;
}

export interface UpdateDoctorData extends Partial<Omit<CreateDoctorData, 'id'>> {
  id: number;
}

export interface DoctorActivity {
  id: number;
  title?: string;
  created_at: string;
  activity_type: string;
  commentable_type?: string;
  likeable_type?: string;
}

export interface DoctorAnalytics {
  total_doctors: number;
  verified_doctors: number;
  unverified_doctors: number;
  verification_rate: number;
  registrations_by_month: Record<string, number>;
  top_countries: Array<{ country: string; doctor_count: number }>;
  top_specialities: Array<{ name: string; doctor_count: number }>;
  active_users: number;
  active_rate: number;
}

export interface LocationCount {
  name: string;
  doctor_count: number;
}

export interface LocationData {
  id: number;
  name: string;
}

interface ApiResponse<T> {
  status: string;
  message?: string;
  data: T;
}

interface PaginatedResponse<T> {
  current_page: number;
  data: T[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: Array<{
    url: string | null;
    label: string;
    active: boolean;
  }>;
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export const doctorsService = {
  list: async (params?: {
    search?: string;
    speciality_id?: number;
    verified?: string;
    country?: string;
    state?: string;
    city?: string;
    date_from?: string;
    date_to?: string;
    sort_by?: string;
    sort_order?: 'asc' | 'desc';
    per_page?: number;
    page?: number;
  }): Promise<{data: Doctor[], pagination: Omit<PaginatedResponse<Doctor>, 'data'>}> => {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Doctor>>>('/admin/doctors', {
        params,
      });
      
      // Handle paginated data inside nested API response
      if (response.data?.data) {
        const { data, ...pagination } = response.data.data;
        return { 
          data: Array.isArray(data) ? data : [],
          pagination 
        };
      }
      
      console.error('Unexpected API response format:', response.data);
      return { 
        data: [], 
        pagination: {
          current_page: 1,
          first_page_url: '',
          from: 0,
          last_page: 1,
          last_page_url: '',
          links: [],
          next_page_url: null,
          path: '',
          per_page: 15,
          prev_page_url: null,
          to: 0,
          total: 0
        } 
      };
    } catch (error) {
      console.error('Error fetching doctors:', error);
      return { 
        data: [], 
        pagination: {
          current_page: 1,
          first_page_url: '',
          from: 0,
          last_page: 1,
          last_page_url: '',
          links: [],
          next_page_url: null,
          path: '',
          per_page: 15,
          prev_page_url: null,
          to: 0,
          total: 0
        } 
      };
    }
  },

  get: async (id: number): Promise<Doctor | null> => {
    try {
      const response = await api.get<ApiResponse<Doctor>>(`/admin/doctors/${id}`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching doctor with id ${id}:`, error);
      return null;
    }
  },

  create: async (data: CreateDoctorData): Promise<Doctor | null> => {
    try {
      const formData = new FormData();
      
      // Add text fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          if (key === 'profile_image' || key === 'medical_registration_certificate') {
            if (value instanceof File) {
              formData.append(key, value);
            }
          } else if (key === 'specialities' && Array.isArray(value)) {
            value.forEach((id, index) => {
              formData.append(`specialities[${index}]`, id.toString());
            });
          } else if (key === 'is_verified' || key === 'is_demo') {
            formData.append(key, value ? '1' : '0');
          } else {
            formData.append(key, value.toString());
          }
        }
      });

      const response = await api.post<ApiResponse<Doctor>>('/admin/doctors', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.data || null;
    } catch (error) {
      console.error('Error creating doctor:', error);
      throw error;
    }
  },

  update: async (data: UpdateDoctorData): Promise<Doctor | null> => {
    try {
      const formData = new FormData();
      formData.append('_method', 'PUT'); // Laravel convention for PUT requests with FormData
      
      // Add text fields
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null && key !== 'id') {
          if (key === 'profile_image' || key === 'medical_registration_certificate') {
            if (value instanceof File) {
              formData.append(key, value);
            }
          } else if (key === 'specialities' && Array.isArray(value)) {
            value.forEach((id, index) => {
              formData.append(`specialities[${index}]`, id.toString());
            });
          } else if (key === 'is_verified' || key === 'is_demo') {
            formData.append(key, value ? '1' : '0');
          } else {
            formData.append(key, value.toString());
          }
        }
      });

      const response = await api.post<ApiResponse<Doctor>>(`/admin/doctors/${data.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating doctor with id ${data.id}:`, error);
      throw error;
    }
  },

  updateVerification: async (id: number, isVerified: boolean, verificationNotes?: string): Promise<Doctor | null> => {
    try {
      const data: { is_verified: number; verification_notes?: string } = {
        is_verified: isVerified ? 1 : 0
      };
      
      if (verificationNotes) {
        data.verification_notes = verificationNotes;
      }
      
      const response = await api.post<ApiResponse<Doctor>>(`/admin/doctors/${id}/verification`, data);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating verification status for doctor with id ${id}:`, error);
      throw error;
    }
  },

  bulkUpdateVerification: async (doctorIds: number[], isVerified: boolean): Promise<void> => {
    try {
      await api.post('/admin/doctors/bulk-verification', {
        doctor_ids: doctorIds,
        is_verified: isVerified ? 1 : 0
      });
    } catch (error) {
      console.error('Error updating verification status for multiple doctors:', error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/doctors/${id}`);
      console.log(`Doctor with id ${id} deleted successfully`);
    } catch (error) {
      console.error(`Error deleting doctor with id ${id}:`, error);
      throw error;
    }
  },
  
  getAnalytics: async (): Promise<DoctorAnalytics> => {
    try {
      const response = await api.get<ApiResponse<DoctorAnalytics>>('/admin/doctors-analytics');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching doctor analytics:', error);
      throw error;
    }
  },
  
  exportDoctors: async (params?: any): Promise<string> => {
    try {
      const response = await api.get('/admin/doctors-export', {
        params,
        responseType: 'blob'
      });
      
      // Create a download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      return url;
    } catch (error) {
      console.error('Error exporting doctors:', error);
      throw error;
    }
  },
  
  getActivityLog: async (id: number): Promise<DoctorActivity[]> => {
    try {
      const response = await api.get<ApiResponse<DoctorActivity[]>>(`/admin/doctors/${id}/activity`);
      return response.data.data || [];
    } catch (error) {
      console.error(`Error fetching activity log for doctor with id ${id}:`, error);
      return [];
    }
  },
  
  getCountries: async (): Promise<LocationData[]> => {
    try {
      const response = await api.get<ApiResponse<LocationData[]>>('/countries');
      return response.data.data || [];
    } catch (error) {
      console.error('Error fetching countries:', error);
      return [];
    }
  },
  
  getStatesByCountry: async (countryId: number): Promise<LocationData[]> => {
    try {
      const response = await api.get<ApiResponse<LocationData[]>>(`/countries/${countryId}/states`);
      return response.data.data || [];
    } catch (error) {
      console.error(`Error fetching states for country ${countryId}:`, error);
      return [];
    }
  },
  
  getCitiesByState: async (stateId: number): Promise<LocationData[]> => {
    try {
      const response = await api.get<ApiResponse<LocationData[]>>(`/states/${stateId}/cities`);
      return response.data.data || [];
    } catch (error) {
      console.error(`Error fetching cities for state ${stateId}:`, error);
      return [];
    }
  },
  
  getAllLocations: async (): Promise<any> => {
    try {
      const response = await api.get<ApiResponse<any>>('/locations');
      return response.data.data || {};
    } catch (error) {
      console.error('Error fetching all locations:', error);
      return {};
    }
  }
}; 