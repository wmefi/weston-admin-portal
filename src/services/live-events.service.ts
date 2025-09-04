import api from "./api.config";

export interface LiveEvent {
  id: number;
  title: string;
  description: string;
  event_date: string;
  end_date: string | null;
  start_time: string;
  end_time: string;
  speciality_id: number;
  speciality?: {
    id: number;
    name: string;
    logo?: string;
  };
  banner_image?: string;
  thumbnail_image?: string;
  banner_image_url?: string;
  thumbnail_image_url?: string;
  is_active: boolean;
  
  // Payment related fields
  is_paid: boolean;
  price?: number;
  currency?: string;
  max_attendees?: number;
  payment_info?: string;
  payment_gateway?: string;
  
  // Early bird settings
  early_bird_enabled: boolean;
  early_bird_price?: number;
  early_bird_end_date?: string;
  
  // Stream settings
  stream_url?: string;
  is_iframe_stream: boolean;
  stream_instructions?: string;
  
  // Additional data
  registrations_count?: number;
  current_price?: number;
  
  created_at?: string;
  updated_at?: string;
}

export interface CreateLiveEventData {
  title: string;
  description: string;
  event_date: string;
  end_date?: string;
  start_time: string;
  end_time: string;
  speciality_id: number;
  banner_image?: File;
  thumbnail_image?: File;
  is_active?: boolean;
  
  // Payment related fields
  is_paid?: boolean;
  price?: number;
  currency?: string;
  max_attendees?: number;
  payment_info?: string;
  payment_gateway?: string;
  
  // Early bird settings
  early_bird_enabled?: boolean;
  early_bird_price?: number;
  early_bird_end_date?: string;
  
  // Stream settings
  stream_url?: string;
  is_iframe_stream?: boolean;
  stream_instructions?: string;
}

export interface UpdateLiveEventData extends Partial<CreateLiveEventData> {
  id: number;
}

interface PaginatedResponseWrapper<T> {
  status: string;
  message?: string;
  data: PaginatedResponse<T>;
}

interface ApiResponseWrapper<T> {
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

export interface EventRegistration {
  id: number;
  user_id: number;
  live_event_id: number;
  registration_date: string;
  is_cancelled: boolean;
  payment_status?: string;
  payment_amount?: number;
  payment_date?: string;
  payment_method?: string;
  payment_reference?: string;
  created_at?: string;
  updated_at?: string;
  doctor?: {
    id: number;
    name: string;
    email?: string;
    profile_picture?: string;
  };
}

export const liveEventsService = {
  list: async (params?: {
    search?: string;
    speciality_id?: number;
    from_date?: string;
    to_date?: string;
  }): Promise<LiveEvent[]> => {
    try {
      const response = await api.get<PaginatedResponseWrapper<LiveEvent> | ApiResponseWrapper<LiveEvent[]>>('/admin/live-events', {
        params,
      });
      
      console.log('Live events response:', response.data);
      
      // Handle paginated data inside nested API response
      if (response.data?.status === 'success' && response.data?.data) {
        if ('current_page' in response.data.data) {
          // It's a paginated response
          return response.data.data.data || [];
        } else if (Array.isArray(response.data.data)) {
          // It's a direct array
          return response.data.data;
        }
      }
      
      // Default to empty array if data is in unexpected format
      console.error('Unexpected API response format:', response.data);
      return [];
    } catch (error) {
      console.error('Error fetching live events:', error);
      return [];
    }
  },

  get: async (id: number): Promise<LiveEvent | null> => {
    try {
      const response = await api.get<ApiResponseWrapper<LiveEvent>>('/admin/live-events/' + id);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error fetching live event with id ${id}:`, error);
      return null;
    }
  },

  create: async (data: CreateLiveEventData): Promise<LiveEvent | null> => {
    try {
      const formData = new FormData();
      
      // Add basic text fields
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('event_date', data.event_date);
      if (data.end_date) formData.append('end_date', data.end_date);
      formData.append('start_time', data.start_time);
      formData.append('end_time', data.end_time);
      
      // Add speciality_id with null check
      if (data.speciality_id !== undefined && data.speciality_id !== null) {
        formData.append('speciality_id', data.speciality_id.toString());
      }
      
      // Add is_active status
      if (data.is_active !== undefined) {
        formData.append('is_active', data.is_active ? '1' : '0');
      }
      
      // Add payment related fields
      if (data.is_paid !== undefined) {
        formData.append('is_paid', data.is_paid ? '1' : '0');
      }
      
      if (data.price !== undefined && data.price !== null) {
        formData.append('price', data.price.toString());
      }
      
      if (data.currency) {
        formData.append('currency', data.currency);
      }
      
      if (data.max_attendees !== undefined && data.max_attendees !== null) {
        formData.append('max_attendees', data.max_attendees.toString());
      }
      
      if (data.payment_gateway) {
        formData.append('payment_gateway', data.payment_gateway);
      }
      
      if (data.payment_info) {
        formData.append('payment_info', data.payment_info);
      }
      
      // Add early bird settings
      if (data.early_bird_enabled !== undefined) {
        formData.append('early_bird_enabled', data.early_bird_enabled ? '1' : '0');
      }
      
      if (data.early_bird_price !== undefined && data.early_bird_price !== null) {
        formData.append('early_bird_price', data.early_bird_price.toString());
      }
      
      if (data.early_bird_end_date) {
        formData.append('early_bird_end_date', data.early_bird_end_date);
      }
      
      // Add stream settings
      if (data.stream_url) {
        formData.append('stream_url', data.stream_url);
      }
      
      if (data.is_iframe_stream !== undefined) {
        formData.append('is_iframe_stream', data.is_iframe_stream ? '1' : '0');
      }
      
      if (data.stream_instructions) {
        formData.append('stream_instructions', data.stream_instructions);
      }
      
      // Add image files if provided
      if (data.banner_image && data.banner_image instanceof File && data.banner_image.size > 0) {
        formData.append('banner_image', data.banner_image);
      }
      
      if (data.thumbnail_image && data.thumbnail_image instanceof File && data.thumbnail_image.size > 0) {
        formData.append('thumbnail_image', data.thumbnail_image);
      }
      
      console.log('Creating live event with data:', {
        title: data.title,
        description: data.description.substring(0, 30) + '...',
        event_date: data.event_date,
        speciality_id: data.speciality_id,
        is_paid: data.is_paid,
        price: data.price,
        currency: data.currency,
        stream_url: data.stream_url,
        is_iframe_stream: data.is_iframe_stream,
        early_bird_enabled: data.early_bird_enabled,
        hasBannerImage: !!data.banner_image,
        hasThumbnailImage: !!data.thumbnail_image
      });

      const response = await api.post<ApiResponseWrapper<LiveEvent>>('/admin/live-events', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('Create response:', response.data);
      return response.data.data || null;
    } catch (error) {
      console.error('Error creating live event:', error);
      throw error;
    }
  },

  update: async (data: UpdateLiveEventData): Promise<LiveEvent | null> => {
    try {
      const formData = new FormData();
      
      // Add basic text fields if provided
      if (data.title) formData.append('title', data.title);
      if (data.description) formData.append('description', data.description);
      if (data.event_date) formData.append('event_date', data.event_date);
      if (data.end_date) formData.append('end_date', data.end_date);
      if (data.start_time) formData.append('start_time', data.start_time);
      if (data.end_time) formData.append('end_time', data.end_time);
      
      // Add speciality_id with null check
      if (data.speciality_id !== undefined && data.speciality_id !== null) {
        formData.append('speciality_id', data.speciality_id.toString());
      }
      
      // Add is_active status
      if (data.is_active !== undefined) {
        formData.append('is_active', data.is_active ? '1' : '0');
      }
      
      // Add payment related fields
      if (data.is_paid !== undefined) {
        formData.append('is_paid', data.is_paid ? '1' : '0');
      }
      
      if (data.price !== undefined && data.price !== null) {
        formData.append('price', data.price.toString());
      }
      
      if (data.currency) {
        formData.append('currency', data.currency);
      }
      
      if (data.max_attendees !== undefined && data.max_attendees !== null) {
        formData.append('max_attendees', data.max_attendees.toString());
      }
      
      if (data.payment_gateway) {
        formData.append('payment_gateway', data.payment_gateway);
      }
      
      if (data.payment_info) {
        formData.append('payment_info', data.payment_info);
      }
      
      // Add early bird settings
      if (data.early_bird_enabled !== undefined) {
        formData.append('early_bird_enabled', data.early_bird_enabled ? '1' : '0');
      }
      
      if (data.early_bird_price !== undefined && data.early_bird_price !== null) {
        formData.append('early_bird_price', data.early_bird_price.toString());
      }
      
      if (data.early_bird_end_date) {
        formData.append('early_bird_end_date', data.early_bird_end_date);
      }
      
      // Add stream settings
      if (data.stream_url) {
        formData.append('stream_url', data.stream_url);
      }
      
      if (data.is_iframe_stream !== undefined) {
        formData.append('is_iframe_stream', data.is_iframe_stream ? '1' : '0');
      }
      
      if (data.stream_instructions) {
        formData.append('stream_instructions', data.stream_instructions);
      }
      
      // Add image files if provided
      if (data.banner_image && data.banner_image instanceof File && data.banner_image.size > 0) {
        formData.append('banner_image', data.banner_image);
      }
      
      if (data.thumbnail_image && data.thumbnail_image instanceof File && data.thumbnail_image.size > 0) {
        formData.append('thumbnail_image', data.thumbnail_image);
      }
      
      console.log('Updating live event with id:', data.id, {
        is_paid: data.is_paid,
        price: data.price,
        currency: data.currency,
        stream_url: data.stream_url,
        is_iframe_stream: data.is_iframe_stream
      });

      const response = await api.post<ApiResponseWrapper<LiveEvent>>('/admin/live-events/' + data.id, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      console.log('Update response:', response.data);
      return response.data.data || null;
    } catch (error) {
      console.error(`Error updating live event with id ${data.id}:`, error);
      throw error;
    }
  },

  getRegistrations: async (eventId: number): Promise<EventRegistration[]> => {
    try {
      const response = await api.get<ApiResponseWrapper<PaginatedResponse<EventRegistration>>>(`/admin/live-events/${eventId}/registrations`);
      
      if (response.data?.status === 'success' && response.data?.data?.data) {
        return response.data.data.data;
      }
      
      return [];
    } catch (error) {
      console.error(`Error fetching registrations for event ${eventId}:`, error);
      return [];
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete('/admin/live-events/' + id);
      console.log(`Live event with id ${id} deleted successfully`);
    } catch (error) {
      console.error(`Error deleting live event with id ${id}:`, error);
      throw error;
    }
  },
}; 