import api from "./api.config";

export interface Article {
  id: number;
  title: string;
  content: string;
  html_content?: string;
  thumbnail_image?: string;
  thumbnail_image_url?: string;
  speciality_id: number;
  speciality?: {
    id: number;
    name: string;
  };
  article_type: 'content' | 'image' | 'link' | 'html';
  external_url?: string;
  is_featured: boolean;
  is_published: boolean;
  publish_date: string;
  created_at?: string;
  updated_at?: string;
  views_count?: number;
  views?: number;
  forum_id?: number;
  forum?: {
    id: number;
    name: string;
  };
}

export interface CreateArticleData {
  title: string;
  content: string;
  html_content?: string;
  speciality_id: number;
  article_type: 'content' | 'image' | 'link' | 'html';
  external_url?: string;
  is_featured?: boolean;
  is_published?: boolean;
  publish_date?: string;
  thumbnail_image?: File;
  forum_id?: number;
}

export interface UpdateArticleData extends Partial<CreateArticleData> {
  id: number;
}

interface ApiResponse<T> {
  status: string;
  data: T;
  message?: string;
}

export interface PaginationData {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from?: number;
  to?: number;
  next_page_url?: string | null;
  prev_page_url?: string | null;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: PaginationData;
}

interface PaginatedResponse<T> {
  status: string;
  data: {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from?: number;
    to?: number;
    next_page_url?: string | null;
    prev_page_url?: string | null;
  };
  message?: string;
}

export const articlesService = {
  async list(params?: { search?: string; page?: number; speciality_id?: number; limit?: number }): Promise<PaginatedResult<Article>> {
    try {
      const response = await api.get<PaginatedResponse<Article> | ApiResponse<Article[]>>('/admin/articles', { params });
      
      // Handle both paginated and direct array responses
      if (response.data.data && 'data' in response.data.data) {
        // Paginated response
        const { data, current_page, last_page, per_page, total, from, to, next_page_url, prev_page_url } = response.data.data;
        return {
          data,
          pagination: {
            current_page,
            last_page,
            per_page,
            total,
            from,
            to,
            next_page_url,
            prev_page_url
          }
        };
      } else {
        // Non-paginated response, create a dummy pagination object
        return {
          data: response.data.data,
          pagination: {
            current_page: 1,
            last_page: 1,
            per_page: response.data.data.length,
            total: response.data.data.length
          }
        };
      }
    } catch (error) {
      console.error('Error fetching articles:', error);
      return { data: [], pagination: { current_page: 1, last_page: 1, per_page: 10, total: 0 } };
    }
  },

  async get(id: number) {
    try {
      const response = await api.get<ApiResponse<Article>>(`/admin/articles/${id}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error fetching article with ID ${id}:`, error);
      throw error;
    }
  },

  async create(data: CreateArticleData) {
    try {
      const formData = new FormData();
      formData.append('title', data.title);
      formData.append('content', data.content);
      formData.append('speciality_id', data.speciality_id.toString());
      formData.append('article_type', data.article_type);
      
      if (data.html_content) {
        formData.append('html_content', data.html_content);
      }
      
      if (data.external_url) {
        formData.append('external_url', data.external_url);
      }
      
      if (data.is_featured !== undefined) {
        formData.append('is_featured', data.is_featured ? '1' : '0');
      }
      
      if (data.is_published !== undefined) {
        formData.append('is_published', data.is_published ? '1' : '0');
      }
      
      if (data.publish_date) {
        formData.append('publish_date', data.publish_date);
      }

      if (data.thumbnail_image instanceof File && data.thumbnail_image.size > 0) {
        console.log('Adding thumbnail to request:', data.thumbnail_image.name, data.thumbnail_image.size);
        formData.append('thumbnail_image', data.thumbnail_image);
      } else if (data.thumbnail_image) {
        console.error('Invalid thumbnail_image:', typeof data.thumbnail_image);
      }
      
      if (data.forum_id) {
        formData.append('forum_id', data.forum_id.toString());
      }

      const response = await api.post<ApiResponse<Article>>('/admin/articles', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.data;
    } catch (error) {
      console.error('Error creating article:', error);
      throw error;
    }
  },

  async update(data: UpdateArticleData) {
    try {
      const formData = new FormData();
      formData.append('_method', 'PUT');
      formData.append('title', data.title);
      formData.append('content', data.content);
      formData.append('speciality_id', data.speciality_id.toString());
      formData.append('article_type', data.article_type);
      
      if (data.html_content) {
        formData.append('html_content', data.html_content);
      }
      
      if (data.external_url) {
        formData.append('external_url', data.external_url);
      }
      
      if (data.is_featured !== undefined) {
        formData.append('is_featured', data.is_featured ? '1' : '0');
      }
      
      if (data.is_published !== undefined) {
        formData.append('is_published', data.is_published ? '1' : '0');
      }
      
      if (data.publish_date) {
        formData.append('publish_date', data.publish_date);
      }

      if (data.thumbnail_image instanceof File && data.thumbnail_image.size > 0) {
        console.log('Adding thumbnail to update request:', data.thumbnail_image.name, data.thumbnail_image.size);
        formData.append('thumbnail_image', data.thumbnail_image);
      } else if (data.thumbnail_image) {
        console.error('Invalid thumbnail_image in update:', typeof data.thumbnail_image);
      }
      
      if (data.forum_id) {
        formData.append('forum_id', data.forum_id.toString());
      }

      const response = await api.post<ApiResponse<Article>>(`/admin/articles/${data.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.data;
    } catch (error) {
      console.error(`Error updating article with ID ${data.id}:`, error);
      throw error;
    }
  },

  async delete(id: number) {
    try {
      const response = await api.delete<ApiResponse<null>>(`/admin/articles/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting article with ID ${id}:`, error);
      throw error;
    }
  },

  async toggleFeatured(id: number, isFeatured: boolean) {
    try {
      const formData = new FormData();
      formData.append('_method', 'PUT');
      formData.append('is_featured', isFeatured ? '1' : '0');

      const response = await api.post<ApiResponse<Article>>(`/admin/articles/${id}`, formData);
      return response.data.data;
    } catch (error) {
      console.error(`Error toggling featured status for article with ID ${id}:`, error);
      throw error;
    }
  }
};

export default articlesService; 