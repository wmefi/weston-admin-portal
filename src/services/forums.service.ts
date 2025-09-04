import api from "./api.config";

export interface Forum {
  id: number;
  name: string;
  title?: string; // Alias for name
  description: string;
  banner?: string;
  logo?: string;
  banner_image?: string;
  thumbnail_image?: string;
  logo_url?: string;
  banner_image_url?: string;
  thumbnail_image_url?: string;
  is_active?: boolean;
  slug?: string;
  speciality_id?: number;
  created_by?: number;
  created_at?: string;
  updated_at?: string;
  specialities?: {
    id: number;
    name: string;
    pivot?: {
      forum_id: number;
      speciality_id: number;
    };
  }[];
}

export interface CreateForumData {
  name: string;
  title?: string; // Alias for name
  description: string;
  speciality_id?: number;
  banner?: File;
  logo?: File;
  banner_image?: File;
  thumbnail_image?: File;
  is_active?: boolean;
  speciality_ids?: number[];
}

export interface UpdateForumData extends Partial<CreateForumData> {
  id: number;
}

export interface ForumContent {
  id: number;
  title: string;
  description: string;
  doctor?: {
    id: number;
    name: string;
  };
  // Add other common content fields here
  [key: string]: any;
}

export interface ForumContentGroup {
  videos?: ForumContent[];
  articles?: ForumContent[];
  case_studies?: ForumContent[];
  live_events?: ForumContent[];
}

export type ForumContentType = 'video' | 'article' | 'case_study' | 'live_event';

export interface AttachContentData {
  content_type: ForumContentType;
  content_id: number;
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

export const forumsService = {
  list: async (params?: {
    speciality_id?: number;
    is_active?: boolean;
  }): Promise<Forum[]> => {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Forum>>>('/admin/forums', {
        params
      });
      
      console.log('Forums response:', response.data);
      
      if (response.data?.status === 'success' && response.data?.data?.data) {
        // Add title alias to each forum for compatibility
        const forums = response.data.data.data.map(forum => {
          return { ...forum, title: forum.name };
        });
        return forums;
      }
      
      // Default to empty array if data is in unexpected format
      console.error('Unexpected API response format:', response.data);
      return [];
    } catch (error) {
      console.error('Error fetching forums:', error);
      return [];
    }
  },

  get: async (id: number): Promise<Forum | null> => {
    try {
      const response = await api.get<ApiResponse<Forum>>(`/admin/forums/${id}`);
      // Add title alias for compatibility
      if (response.data.data) {
        return { ...response.data.data, title: response.data.data.name };
      }
      return null;
    } catch (error) {
      console.error(`Error fetching forum with id ${id}:`, error);
      return null;
    }
  },

  create: async (data: CreateForumData): Promise<Forum | null> => {
    try {
      const formData = new FormData();
      
      // Add text fields
      formData.append('name', data.name || data.title || '');
      formData.append('description', data.description);
      
      if (data.speciality_id) {
        formData.append('speciality_id', data.speciality_id.toString());
      }
      
      if (data.is_active !== undefined) {
        formData.append('is_active', data.is_active ? '1' : '0');
      }
      
      // Add speciality IDs if provided
      if (data.speciality_ids && data.speciality_ids.length > 0) {
        data.speciality_ids.forEach((id, index) => {
          formData.append(`speciality_ids[${index}]`, id.toString());
        });
      }
      
      // Add image files if provided
      if (data.logo && data.logo instanceof File && data.logo.size > 0) {
        formData.append('logo', data.logo);
      }
      
      if (data.banner && data.banner instanceof File && data.banner.size > 0) {
        formData.append('banner', data.banner);
      }
      
      if (data.banner_image && data.banner_image instanceof File && data.banner_image.size > 0) {
        formData.append('banner_image', data.banner_image);
      }
      
      if (data.thumbnail_image && data.thumbnail_image instanceof File && data.thumbnail_image.size > 0) {
        formData.append('thumbnail_image', data.thumbnail_image);
      }
      
      const response = await api.post<ApiResponse<Forum>>('/admin/forums', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Add title alias for compatibility
      if (response.data.data) {
        return { ...response.data.data, title: response.data.data.name };
      }
      return null;
    } catch (error) {
      console.error('Error creating forum:', error);
      throw error;
    }
  },

  update: async (data: UpdateForumData): Promise<Forum | null> => {
    try {
      const formData = new FormData();
      
      // Add text fields if provided
      if (data.title || data.name) formData.append('name', data.name || data.title || '');
      if (data.description) formData.append('description', data.description);
      
      if (data.speciality_id) {
        formData.append('speciality_id', data.speciality_id.toString());
      }
      
      if (data.is_active !== undefined) {
        formData.append('is_active', data.is_active ? '1' : '0');
      }
      
      // Add speciality IDs if provided
      if (data.speciality_ids && data.speciality_ids.length > 0) {
        data.speciality_ids.forEach((id, index) => {
          formData.append(`speciality_ids[${index}]`, id.toString());
        });
      }
      
      // Add image files if provided
      if (data.logo && data.logo instanceof File && data.logo.size > 0) {
        formData.append('logo', data.logo);
      }
      
      if (data.banner && data.banner instanceof File && data.banner.size > 0) {
        formData.append('banner', data.banner);
      }
      
      if (data.banner_image && data.banner_image instanceof File && data.banner_image.size > 0) {
        formData.append('banner_image', data.banner_image);
      }
      
      if (data.thumbnail_image && data.thumbnail_image instanceof File && data.thumbnail_image.size > 0) {
        formData.append('thumbnail_image', data.thumbnail_image);
      }
      
      // Laravel often requires a PUT/PATCH request to be sent as POST with _method=PUT
      formData.append('_method', 'PUT');
      
      const response = await api.post<ApiResponse<Forum>>(`/admin/forums/${data.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Add title alias for compatibility
      if (response.data.data) {
        return { ...response.data.data, title: response.data.data.name };
      }
      return null;
    } catch (error) {
      console.error(`Error updating forum with id ${data.id}:`, error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/forums/${id}`);
    } catch (error) {
      console.error(`Error deleting forum with id ${id}:`, error);
      throw error;
    }
  },

  getContent: async (
    id: number, 
    params?: {
      content_type?: ForumContentType;
    }
  ): Promise<ForumContentGroup | ForumContent[]> => {
    try {
      const response = await api.get<ApiResponse<any>>(`/admin/forums/${id}/content`, { params });
      
      if (response.data?.status === 'success') {
        if (params?.content_type) {
          // Return paginated list of specific content type
          if (response.data.data?.data) {
            return response.data.data.data as ForumContent[];
          }
          return [];
        } else {
          // Return grouped content by type
          return response.data.data as ForumContentGroup;
        }
      }
      
      return params?.content_type ? [] : {};
    } catch (error) {
      console.error(`Error fetching content for forum ${id}:`, error);
      return params?.content_type ? [] : {};
    }
  },

  attachContent: async (id: number, data: AttachContentData): Promise<boolean> => {
    try {
      await api.post(`/admin/forums/${id}/content`, data);
      return true;
    } catch (error) {
      console.error(`Error attaching content to forum ${id}:`, error);
      throw error;
    }
  },

  detachContent: async (id: number, data: AttachContentData): Promise<boolean> => {
    try {
      await api.delete(`/admin/forums/${id}/content`, { data });
      return true;
    } catch (error) {
      console.error(`Error detaching content from forum ${id}:`, error);
      throw error;
    }
  }
};