import api from './api.config';

export interface Notification {
  id: number;
  title: string;
  content: string;
  content_type: 'video' | 'case' | 'article' | 'event' | 'forum' | 'survey';
  content_id: number;
  scheduled_at: string;
  is_sent: boolean;
  created_at: string;
  updated_at: string;
  recipients?: {
    doctors?: number[];
    specialities?: number[];
  };
}

export interface CreateNotificationData {
  title: string;
  content: string;
  content_type: 'video' | 'case' | 'article' | 'event' | 'forum' | 'survey';
  content_id: number;
  scheduled_at: string;
  recipients: {
    doctors?: number[];
    specialities?: number[];
  };
}

export interface UpdateNotificationData extends Partial<CreateNotificationData> {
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

export const notificationsService = {
  list: async (params?: {
    search?: string;
    content_type?: string;
    is_sent?: boolean;
  }): Promise<Notification[]> => {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Notification>>>('/admin/notifications', {
        params,
      });
      
      // Handle paginated data inside nested API response
      if (response.data?.data?.data && Array.isArray(response.data.data.data)) {
        return response.data.data.data;
      }
      
      console.error('Unexpected API response format:', response.data);
      return [];
    } catch (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
  },

  get: async (id: number): Promise<Notification | null> => {
    try {
      const response = await api.get<ApiResponse<Notification>>(`/admin/notifications/${id}`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching notification with id ${id}:`, error);
      return null;
    }
  },

  create: async (data: CreateNotificationData): Promise<Notification | null> => {
    try {
      const response = await api.post<ApiResponse<Notification>>('/admin/notifications', data);
      return response.data.data || null;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  },

  update: async (data: UpdateNotificationData): Promise<Notification | null> => {
    try {
      const response = await api.put<ApiResponse<Notification>>(`/admin/notifications/${data.id}`, data);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating notification with id ${data.id}:`, error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/notifications/${id}`);
    } catch (error) {
      console.error(`Error deleting notification with id ${id}:`, error);
      throw error;
    }
  },

  sendNow: async (id: number): Promise<Notification | null> => {
    try {
      const response = await api.post<ApiResponse<Notification>>(`/admin/notifications/${id}/send`);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error sending notification with id ${id}:`, error);
      throw error;
    }
  },
}; 