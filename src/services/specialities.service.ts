import api from './api.config';

export interface Speciality {
  id: number;
  name: string;
  description: string;
  color: string | null;
  logo: string;
  doctors_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSpecialityData {
  name: string;
  description: string;
  color: string;
  logo: File;
}

export interface UpdateSpecialityData extends Partial<CreateSpecialityData> {
  id: number;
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

export const specialitiesService = {
  list: async (search?: string): Promise<Speciality[]> => {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Speciality>>>('/admin/specialities', {
        params: { search },
      });
      
      console.log('Specialities response:', response.data);
      
      // Handle paginated data inside nested API response
      if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
        return response.data.data.data;
      }
      
      // Handle paginated data directly
      if (response.data?.data && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      
      // Default to empty array if data is in unexpected format
      console.error('Unexpected API response format:', response.data);
      return [];
    } catch (error) {
      console.error('Error fetching specialities:', error);
      return [];
    }
  },

  get: async (id: number): Promise<Speciality | null> => {
    try {
      const response = await api.get<ApiResponse<Speciality>>(`/admin/specialities/${id}`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching speciality with id ${id}:`, error);
      return null;
    }
  },

  create: async (data: CreateSpecialityData): Promise<Speciality | null> => {
    try {
      const formData = new FormData();
      
      // Add basic fields
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('color', data.color || '');
      
      // Add logo file if valid
      if (data.logo && data.logo instanceof File && data.logo.size > 0) {
        formData.append('logo', data.logo);
      }
      
      console.log('Creating speciality with data:', {
        name: data.name,
        description: data.description,
        color: data.color,
        hasLogo: !!(data.logo && data.logo instanceof File)
      });

      const response = await api.post<ApiResponse<Speciality>>('/admin/specialities', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('Create response:', response.data);
      return response.data.data || null;
    } catch (error) {
      console.error('Error creating speciality:', error);
      throw error;
    }
  },

  update: async (data: UpdateSpecialityData): Promise<Speciality | null> => {
    try {
      const formData = new FormData();
      
      // Add basic fields
      if (data.name) formData.append('name', data.name);
      if (data.description) formData.append('description', data.description);
      
      // Add color with special handling for null values
      if (data.color !== undefined) {
        formData.append('color', data.color || '');
      }
      
      // Add logo file if valid
      if (data.logo && data.logo instanceof File && data.logo.size > 0) {
        formData.append('logo', data.logo);
      }
      
      console.log('Updating speciality with data:', {
        id: data.id,
        name: data.name,
        description: data.description,
        color: data.color,
        hasLogo: !!(data.logo && data.logo instanceof File)
      });

      const response = await api.post<ApiResponse<Speciality>>(`/admin/specialities/${data.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('Update response:', response.data);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating speciality with id ${data.id}:`, error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/specialities/${id}`);
    } catch (error) {
      console.error(`Error deleting speciality with id ${id}:`, error);
      throw error;
    }
  },

  getDoctors: async (id: number): Promise<any[]> => {
    try {
      const response = await api.get<ApiResponse<any[]>>(`/admin/specialities/${id}/doctors`);
      return response.data.data || [];
    } catch (error) {
      console.error(`Error fetching doctors for speciality with id ${id}:`, error);
      return [];
    }
  },
}; 