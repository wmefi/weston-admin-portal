import api from "./api.config";

export interface VideoDoctor {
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
}

export interface Video {
  id: number;
  title: string;
  description: string;
  doctor_id: number;
  video_type: 'youtube' | 'vimeo' | 'cdn';
  video_url: string;
  video_path: string | null;
  thumbnail: string;
  tags: string[] | string;
  views: number;
  forum_id: number | null;
  created_at: string;
  updated_at: string;
  is_liked: boolean;
  likes_count: number;
  comments_count: number;
  doctor?: VideoDoctor;
}

export interface CreateVideoData {
  title: string;
  description: string;
  video_type: 'youtube' | 'vimeo' | 'cdn';
  video_url: string;
  tags?: string[];
  forum_id?: number;
  doctor_id?: number;
  thumbnail_file?: File;
}

export interface UpdateVideoData extends Partial<CreateVideoData> {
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

export const videosService = {
  list: async (params?: {
    search?: string;
    doctor_id?: number;
    from_date?: string;
    to_date?: string;
  }): Promise<Video[]> => {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Video>>>('/admin/videos', {
        params,
      });
      
      // Handle paginated data inside nested API response
      if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
        return response.data.data.data;
      }
      
      console.error('Unexpected API response format:', response.data);
      return [];
    } catch (error) {
      console.error('Error fetching videos:', error);
      return [];
    }
  },

  get: async (id: number): Promise<Video | null> => {
    try {
      const response = await api.get<ApiResponse<Video>>(`/admin/videos/${id}`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching video with id ${id}:`, error);
      return null;
    }
  },

  create: async (data: CreateVideoData): Promise<Video | null> => {
    try {
      console.log('Creating video with data:', data);
      let formData: FormData | undefined;
      
      if (data.thumbnail_file) {
        formData = new FormData();
        Object.keys(data).forEach(key => {
          const value = data[key as keyof CreateVideoData];
          if (key === 'thumbnail_file' && value instanceof File) {
            formData!.append('thumbnail', value);
          } else if (key === 'tags' && Array.isArray(value)) {
            // Handle tags properly - send as individual array items
            value.forEach((tag, index) => {
              formData!.append(`tags[${index}]`, tag);
            });
          } else if (value !== undefined && value !== null && !(value instanceof File)) {
            formData!.append(key, String(value));
          }
        });
      }
      
      const response = await api.post<ApiResponse<Video>>(
        '/admin/videos',
        formData || {
          ...data,
          thumbnail_file: undefined // Remove file from JSON payload
        },
        formData ? {
          headers: { 'Content-Type': 'multipart/form-data' }
        } : undefined
      );
      
      console.log('Create response:', response.data);
      return response.data.data || null;
    } catch (error) {
      console.error('Error creating video:', error);
      throw error;
    }
  },

  update: async (data: UpdateVideoData): Promise<Video | null> => {
    try {
      console.log('Updating video with data:', data);
      
      // Always use FormData for consistent handling with the API
      const formData = new FormData();
      
      // Add the required method override for Laravel
      formData.append('_method', 'PUT');
      
      // Add all other fields
      Object.keys(data).forEach(key => {
        const value = data[key as keyof UpdateVideoData];
        
        if (key === 'id') {
          formData.append('id', String(value));
        } else if (key === 'thumbnail_file' && value instanceof File) {
          formData.append('thumbnail', value);
        } else if (key === 'tags' && Array.isArray(value)) {
          // Handle tags properly - send as individual array items
          value.forEach((tag, index) => {
            formData.append(`tags[${index}]`, tag);
          });
        } else if (value !== undefined && value !== null && !(value instanceof File)) {
          formData.append(key, String(value));
        }
      });
      
      const response = await api.post<ApiResponse<Video>>(
        `/admin/videos/${data.id}`, 
        formData, 
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );
      
      console.log('Update response:', response.data);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating video with id ${data.id}:`, error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/videos/${id}`);
      console.log(`Video with id ${id} deleted successfully`);
    } catch (error) {
      console.error(`Error deleting video with id ${id}:`, error);
      throw error;
    }
  },
}; 