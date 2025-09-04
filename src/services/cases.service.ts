import api from "./api.config";

export interface CaseImage {
  id: number;
  case_id: number;
  image_path: string;
  image_url: string;
  created_at?: string;
  updated_at?: string;
}

export interface Doctor {
  id: number;
  name: string;
  email?: string;
  phone?: string;
  profile_image?: string;
  bio?: string;
  experience_years?: number;
  workplace?: string;
  is_verified?: number;
  specialities?: { id: number; name: string }[];
  created_at?: string;
  updated_at?: string;
}

export interface CaseComment {
  id: number;
  case_id: number;
  user_id: number;
  comment: string;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    name: string;
    profile_picture?: string;
  };
}

export interface Case {
  id: number;
  title: string;
  description: string;
  patient_age?: number;
  patient_gender?: string;
  patient_history?: string;
  diagnosis?: string;
  treatment?: string;
  is_approved: boolean;
  speciality_id?: number;
  speciality?: {
    id: number;
    name: string;
  };
  doctor_id?: number;
  doctor?: Doctor;
  forum_id?: number;
  forum?: {
    id: number;
    name: string;
    logo_url?: string;
  };
  comments_count?: number;
  likes_count?: number;
  created_at?: string;
  updated_at?: string;
  case_images?: CaseImage[];
  images?: CaseImage[];
  specialities?: Array<{ id: number; name: string }>;
  tags?: string[];
}

export interface CaseLike {
  id: number;
  case_id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  user?: {
    id: number;
    name: string;
    profile_picture?: string;
  };
}

export interface CreateCaseData {
  title: string;
  description: string;
  patient_age?: number;
  patient_gender?: string;
  patient_history?: string;
  diagnosis?: string;
  treatment?: string;
  speciality_id?: number;
  doctor_id?: number;
  is_approved?: boolean;
  images?: File[];
  image_filenames?: string[];
  specialities?: number[];
  tags?: string[];
  forum_id?: number;
}

export interface UpdateCaseData extends Partial<CreateCaseData> {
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

// Add a debugging function to log API response structure
function logApiResponseStructure(response: any) {
  console.log('API Response structure:', {
    hasData: 'data' in response,
    nestedDataArray: 'data' in response && 'data' in response.data && Array.isArray(response.data.data),
    topLevelPagination: 'data' in response && 'current_page' in response.data,
    responseType: typeof response,
    dataType: response.data ? typeof response.data : 'undefined'
  });
  
  if ('data' in response && response.data) {
    console.log('First level data keys:', Object.keys(response.data));
    
    if ('data' in response.data && Array.isArray(response.data.data) && response.data.data.length > 0) {
      console.log('Example case structure:', Object.keys(response.data.data[0]));
      
      // Log image structure if available
      const firstCase = response.data.data[0];
      if (firstCase.images && Array.isArray(firstCase.images) && firstCase.images.length > 0) {
        console.log('Example image structure:', Object.keys(firstCase.images[0]));
      }
    }
  }
}

export const casesService = {
  list: async (params?: {
    doctor_id?: number;
    speciality_id?: number;
    is_approved?: boolean;
    search?: string;
  }): Promise<Case[]> => {
    try {
      const response = await api.get<ApiResponse<PaginatedResponse<Case>>>('/admin/cases', {
        params
      });
      
      if (response.data?.status === 'success' && response.data?.data?.data) {
        return response.data.data.data;
      }
      
      // Default to empty array if data is in unexpected format
      console.error('Unexpected API response format:', response.data);
      return [];
    } catch (error) {
      console.error('Error fetching cases:', error);
      return [];
    }
  },

  get: async (id: number): Promise<Case | null> => {
    try {
      const response = await api.get<ApiResponse<Case>>(`/admin/cases/${id}`);
      return response.data.data;
    } catch (error) {
      console.error(`Error fetching case with id ${id}:`, error);
      return null;
    }
  },

  create: async (data: CreateCaseData): Promise<Case | null> => {
    try {
      const formData = new FormData();
      
      // Add text fields
      formData.append('title', data.title);
      formData.append('description', data.description);
      
      if (data.patient_age !== undefined) {
        formData.append('patient_age', data.patient_age.toString());
      }
      
      if (data.patient_gender) {
        formData.append('patient_gender', data.patient_gender);
      }
      
      if (data.patient_history) {
        formData.append('patient_history', data.patient_history);
      }
      
      if (data.diagnosis) {
        formData.append('diagnosis', data.diagnosis);
      }
      
      if (data.treatment) {
        formData.append('treatment', data.treatment);
      }
      
      if (data.speciality_id) {
        formData.append('speciality_id', data.speciality_id.toString());
      }
      
      if (data.doctor_id) {
        formData.append('doctor_id', data.doctor_id.toString());
      }
      
      if (data.is_approved !== undefined) {
        formData.append('is_approved', data.is_approved ? '1' : '0');
      }
      
      // Add forum id (defaults to Weston Medical)
      formData.append('forum_id', (data.forum_id || 1).toString());
      
      // Add specialities if provided
      if (data.specialities && data.specialities.length > 0) {
        data.specialities.forEach((id, index) => {
          formData.append(`specialities[${index}]`, id.toString());
        });
      }
      
      // Add tags if provided
      if (data.tags && data.tags.length > 0) {
        data.tags.forEach((tag, index) => {
          formData.append(`tags[${index}]`, tag);
        });
      }
      
      // Handle uploaded images - prioritize pre-uploaded image filenames over direct file uploads
      if (data.image_filenames && data.image_filenames.length > 0) {
        // Add image filenames from chunked upload
        data.image_filenames.forEach((filename, index) => {
          formData.append(`image_filenames[${index}]`, filename);
        });
      } else if (data.images && data.images.length > 0) {
        // Legacy: Add direct image files if no chunked uploads
        data.images.forEach((image, index) => {
          formData.append(`images[${index}]`, image);
        });
      }
      
      const response = await api.post<ApiResponse<Case>>('/admin/cases', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data.data;
    } catch (error) {
      console.error('Error creating case:', error);
      throw error;
    }
  },

  update: async (data: UpdateCaseData): Promise<Case | null> => {
    try {
      const formData = new FormData();
      
      // Add text fields if provided
      if (data.title) formData.append('title', data.title);
      if (data.description) formData.append('description', data.description);
      
      if (data.patient_age !== undefined) {
        formData.append('patient_age', data.patient_age.toString());
      }
      
      if (data.patient_gender) {
        formData.append('patient_gender', data.patient_gender);
      }
      
      if (data.patient_history) {
        formData.append('patient_history', data.patient_history);
      }
      
      if (data.diagnosis) {
        formData.append('diagnosis', data.diagnosis);
      }
      
      if (data.treatment) {
        formData.append('treatment', data.treatment);
      }
      
      if (data.speciality_id) {
        formData.append('speciality_id', data.speciality_id.toString());
      }
      
      if (data.doctor_id) {
        formData.append('doctor_id', data.doctor_id.toString());
      }
      
      if (data.is_approved !== undefined) {
        formData.append('is_approved', data.is_approved ? '1' : '0');
      }
      
      // Add forum id if provided (defaults to Weston Medical)
      formData.append('forum_id', (data.forum_id || 1).toString());
      
      // Add specialities if provided
      if (data.specialities && data.specialities.length > 0) {
        data.specialities.forEach((id, index) => {
          formData.append(`specialities[${index}]`, id.toString());
        });
      }
      
      // Add tags if provided
      if (data.tags && data.tags.length > 0) {
        data.tags.forEach((tag, index) => {
          formData.append(`tags[${index}]`, tag);
        });
      }
      
      // Handle uploaded images - prioritize pre-uploaded image filenames over direct file uploads
      if (data.image_filenames && data.image_filenames.length > 0) {
        // Add image filenames from chunked upload
        data.image_filenames.forEach((filename, index) => {
          formData.append(`image_filenames[${index}]`, filename);
        });
      } else if (data.images && data.images.length > 0) {
        // Legacy: Add direct image files if no chunked uploads
        data.images.forEach((image, index) => {
          formData.append(`images[${index}]`, image);
        });
      }
      
      // Laravel often requires a PUT/PATCH request to be sent as POST with _method=PUT
      formData.append('_method', 'PUT');
      
      const response = await api.post<ApiResponse<Case>>(`/admin/cases/${data.id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data.data;
    } catch (error) {
      console.error(`Error updating case with id ${data.id}:`, error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await api.delete(`/admin/cases/${id}`);
    } catch (error) {
      console.error(`Error deleting case with id ${id}:`, error);
      throw error;
    }
  },

  getComments: async (caseId: number): Promise<CaseComment[]> => {
    try {
      const response = await api.get<ApiResponse<CaseComment[]>>(`/admin/cases/${caseId}/comments`);
      if (response.data?.status === 'success') {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error(`Error fetching comments for case ${caseId}:`, error);
      return [];
    }
  },

  addComment: async (caseId: number, comment: string): Promise<CaseComment | null> => {
    try {
      const response = await api.post<ApiResponse<CaseComment>>(`/admin/cases/${caseId}/comments`, {
        comment
      });
      return response.data.data;
    } catch (error) {
      console.error(`Error adding comment to case ${caseId}:`, error);
      throw error;
    }
  },

  getLikes: async (caseId: number): Promise<CaseLike[]> => {
    try {
      const response = await api.get<ApiResponse<CaseLike[]>>(`/admin/cases/${caseId}/likes`);
      if (response.data?.status === 'success') {
        return response.data.data;
      }
      return [];
    } catch (error) {
      console.error(`Error fetching likes for case ${caseId}:`, error);
      return [];
    }
  },

  toggleLike: async (caseId: number): Promise<void> => {
    try {
      await api.post(`/admin/cases/${caseId}/toggle-like`);
    } catch (error) {
      console.error(`Error toggling like for case ${caseId}:`, error);
      throw error;
    }
  },

  toggleApproval: async (id: number, isApproved: boolean): Promise<Case | null> => {
    try {
      const response = await api.post<ApiResponse<Case>>(`/admin/cases/${id}/toggle-approval`, {
        is_approved: isApproved
      });
      return response.data.data;
    } catch (error) {
      console.error(`Error toggling approval for case ${id}:`, error);
      throw error;
    }
  }
};

export default casesService; 