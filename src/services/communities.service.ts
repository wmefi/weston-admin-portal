import api from "./api.config";

export interface Community {
  id: number;
  name: string;
  description: string;
  is_private: boolean;
  banner_image?: string;
  banner_image_url?: string;
  members_count?: number;
  created_at?: string;
  updated_at?: string;
  creator?: {
    id: number;
    name: string;
    email?: string;
  };
}

export interface CreateCommunityData {
  name: string;
  description: string;
  is_private: boolean;
  banner_image?: File;
}

export interface UpdateCommunityData extends Partial<CreateCommunityData> {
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

export const communitiesService = {
  list: async (params?: {
    search?: string;
    creator_id?: number;
  }): Promise<Community[]> => {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Community> | Community[]>>('/admin/communities', {
        params,
      });
      
      console.log('Communities response:', response.data);
      
      // Handle paginated data inside nested API response
      if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
        return response.data.data.data;
      }
      
      // Handle data directly as array
      if (response.data?.data && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      
      // Default to empty array if data is in unexpected format
      console.error('Unexpected API response format:', response.data);
      return [];
    } catch (error) {
      console.error('Error fetching communities:', error);
      return [];
    }
  },

  get: async (id: number): Promise<Community | null> => {
    try {
      const response = await api.get<ApiResponse<Community>>(`/admin/communities/${id}`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching community with id ${id}:`, error);
      return null;
    }
  },

  create: async (data: CreateCommunityData): Promise<Community | null> => {
    try {
      const formData = new FormData();
      
      // Add basic fields
      formData.append('name', data.name);
      formData.append('description', data.description);
      formData.append('is_private', data.is_private.toString());
      
      // Add banner image if provided
      if (data.banner_image && data.banner_image instanceof File && data.banner_image.size > 0) {
        formData.append('banner_image', data.banner_image);
      }
      
      console.log('Creating community with data:', {
        name: data.name,
        description: data.description.substring(0, 30) + '...',
        is_private: data.is_private,
        hasBannerImage: !!data.banner_image
      });

      const response = await api.post<ApiResponse<Community>>('/admin/communities', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('Create response:', response.data);
      return response.data.data || null;
    } catch (error) {
      console.error('Error creating community:', error);
      throw error;
    }
  },

  update: async (data: UpdateCommunityData): Promise<Community | null> => {
    try {
      const formData = new FormData();
      
      // Add basic fields if provided
      if (data.name) formData.append('name', data.name);
      if (data.description) formData.append('description', data.description);
      if (data.is_private !== undefined) formData.append('is_private', data.is_private.toString());
      
      // Add banner image if provided
      if (data.banner_image && data.banner_image instanceof File && data.banner_image.size > 0) {
        formData.append('banner_image', data.banner_image);
      }
      
      console.log('Updating community with id:', data.id);

      const response = await api.put<ApiResponse<Community>>(`/admin/communities/${data.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('Update response:', response.data);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating community with id ${data.id}:`, error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/communities/${id}`);
      console.log(`Community with id ${id} deleted successfully`);
    } catch (error) {
      console.error(`Error deleting community with id ${id}:`, error);
      throw error;
    }
  },
}; 