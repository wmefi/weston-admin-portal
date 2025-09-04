import api from './api.config';

export interface Banner {
  id: number;
  title: string;
  description?: string; // Make optional
  action_type: string;
  target_url: string | null;
  is_active: boolean;
  is_homepage: boolean;
  position: number;
  priority: number;
  image: string;
  image_url?: string;
  start_date?: string | null;
  end_date?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateBannerData {
  title: string;
  description?: string; // Make optional
  action_type: string;
  target_url: string;
  is_active: boolean;
  is_homepage: boolean;
  position: number;
  priority: number;
  image_filename?: string; // Use this for all uploads now
}

export interface UpdateBannerData extends Partial<CreateBannerData> {
  id: number;
}

export interface UpdateBannerOrderData {
  banners: Array<{
    id: number;
    position: number;
  }>;
}

interface ApiResponse<T> {
  status: string;
  message?: string;
  data: T;
}

interface ChunkedUploadResponse {
  status: string;
  message?: string;
  data: {
    file_id: string;
    chunk?: number;
    chunks?: number;
    is_last: boolean;
    progress?: number;
    filename?: string;
    url?: string;
  };
}

export const bannersService = {
  list: async (): Promise<Banner[]> => {
    try {
      const response = await api.get<ApiResponse<Banner[]>>('/admin/banners');
      console.log('Banners response:', response.data);
      
      // Handle data nested in response
      if (response.data?.data && Array.isArray(response.data.data)) {
        return response.data.data;
      }
      
      // If data is directly in response and is an array
      if (Array.isArray(response.data)) {
        return response.data;
      }
      
      // Default to empty array if format is unexpected
      console.error('Unexpected API response format:', response.data);
      return [];
    } catch (error) {
      console.error('Error fetching banners:', error);
      return [];
    }
  },

  get: async (id: number): Promise<Banner | null> => {
    try {
      const response = await api.get<ApiResponse<Banner>>(`/admin/banners/${id}`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching banner with id ${id}:`, error);
      return null;
    }
  },

  // New chunked upload method for banner images
  chunkedUploadImage: async (
    chunk: Blob, 
    chunkNumber: number, 
    totalChunks: number, 
    fileName: string,
    fileId: string
  ): Promise<ChunkedUploadResponse> => {
    try {
      const formData = new FormData();
      formData.append('image', chunk);
      formData.append('chunk', chunkNumber.toString());
      formData.append('chunks', totalChunks.toString());
      formData.append('name', fileName);
      formData.append('file_id', fileId);
      
      const response = await api.post<ChunkedUploadResponse>(
        '/api/admin/upload/banner-image', 
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );
      
      return response.data;
    } catch (error) {
      console.error('Error uploading chunk:', error);
      throw error;
    }
  },

  create: async (data: CreateBannerData): Promise<Banner | null> => {
    try {
      // Use a simple JSON request with the image_filename
      const response = await api.post<ApiResponse<Banner>>('/admin/banners', {
        title: data.title,
        description: data.description || '', // Send empty string if undefined
        action_type: data.action_type,
        target_url: data.target_url || '',
        is_active: data.is_active,
        is_homepage: data.is_homepage,
        position: data.position,
        priority: data.priority,
        image_filename: data.image_filename
      });
      
      return response.data.data || null;
    } catch (error) {
      console.error('Error creating banner:', error);
      throw error;
    }
  },

  update: async (data: UpdateBannerData): Promise<Banner | null> => {
    try {
      // Use a simple JSON request with the image_filename
      const response = await api.post<ApiResponse<Banner>>(`/admin/banners/${data.id}`, {
        _method: 'PUT',
        ...(data.title && { title: data.title }),
        // Include description even if empty string
        ...({ description: data.description || '' }), 
        ...(data.action_type && { action_type: data.action_type }),
        ...(data.target_url !== undefined && { target_url: data.target_url || '' }),
        ...(data.is_active !== undefined && { is_active: data.is_active }),
        ...(data.is_homepage !== undefined && { is_homepage: data.is_homepage }),
        ...(data.position !== undefined && { position: data.position }),
        ...(data.priority !== undefined && { priority: data.priority }),
        ...(data.image_filename && { image_filename: data.image_filename })
      });
      
      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating banner with id ${data.id}:`, error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/banners/${id}`);
    } catch (error) {
      console.error(`Error deleting banner with id ${id}:`, error);
      throw error;
    }
  },

  toggleStatus: async (id: number): Promise<Banner> => {
    try {
      const response = await api.patch<ApiResponse<Banner>>(`/admin/banners/${id}/toggle-status`);
      if (!response.data.data) {
        throw new Error('Invalid response format from toggle status');
      }
      return response.data.data;
    } catch (error) {
      console.error(`Error toggling status for banner with id ${id}:`, error);
      throw error;
    }
  },

  updateOrder: async (data: UpdateBannerOrderData): Promise<void> => {
    try {
      await api.post('/admin/banners/update-order', data);
    } catch (error) {
      console.error('Error updating banner order:', error);
      throw error;
    }
  },
}; 