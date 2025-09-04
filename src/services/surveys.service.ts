import api from './api.config';

// Types
export interface Survey {
  id: number;
  title: string;
  description: string;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  is_protected: boolean;
  agreement_text: string | null;
  agreement_file: string | null;
  created_by: number;
  created_at: string;
  updated_at: string;
  creator?: {
    id: number;
    name: string;
  };
  forums?: Array<{
    id: number;
    name: string;
    description?: string;
  }>;
  questions?: SurveyQuestion[];
}

export interface SurveyQuestion {
  id?: number;
  survey_id?: number;
  question_text: string;
  question_type: 'multiple_choice' | 'rating' | 'text';
  is_required: boolean;
  order: number;
  additional_settings?: string | null;
  options?: SurveyOption[];
}

export interface SurveyOption {
  id?: number;
  question_id?: number;
  option_text: string;
  order: number;
}

export interface SurveyResponse {
  id: number;
  doctor_id: number;
  survey_id: number;
  question_id: number;
  option_id?: number | null;
  rating_value?: number | null;
  response_text?: string | null;
  created_at: string;
  doctor: {
    id: number;
    name: string;
    email: string;
  };
}

export interface SurveyAnalytics {
  total_responses: number;
  questions: Array<{
    id: number;
    text: string;
    type: string;
    response_count: number;
    option_counts?: Array<{
      option_text: string;
      count: number;
    }>;
    average_rating?: number;
    rating_distribution?: Record<string, number>;
    responses?: string[];
  }>;
}

export interface SurveyAgreement {
  agreement_text: string | null;
  agreement_file_url: string | null;
}

// API Service Functions
export const getSurveys = async (page = 1) => {
  const response = await api.get(`/admin/surveys?page=${page}`);
  return response.data;
};

export const getSurveyById = async (id: number) => {
  const response = await api.get(`/admin/surveys/${id}`);
  return response.data;
};

export const createSurvey = async (surveyData: FormData) => {
  const response = await api.post('/admin/surveys', surveyData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const updateSurvey = async (id: number, surveyData: Partial<Survey>) => {
  const response = await api.put(`/admin/surveys/${id}`, surveyData);
  return response.data;
};

export const deleteSurvey = async (id: number) => {
  const response = await api.delete(`/admin/surveys/${id}`);
  return response.data;
};

export const updateDoctorAccess = async (id: number, data: FormData) => {
  const response = await api.post(`/admin/surveys/${id}/doctor-access`, data, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
  return response.data;
};

export const getSurveyAnalytics = async (id: number) => {
  const response = await api.get(`/admin/surveys/${id}/analytics`);
  return response.data;
};

export const getSurveyResponses = async (id: number) => {
  const response = await api.get(`/admin/surveys/${id}/responses`);
  return response.data;
};

export const getDoctorResponses = async (surveyId: number, doctorId: number) => {
  const response = await api.get(`/admin/surveys/${surveyId}/responses/${doctorId}`);
  return response.data;
};

export const getResponseStats = async (id: number) => {
  const response = await api.get(`/admin/surveys/${id}/response-stats`);
  return response.data;
};

export const deleteResponse = async (id: number) => {
  const response = await api.delete(`/admin/survey-responses/${id}`);
  return response.data;
};

export const exportResponses = async (id: number) => {
  const response = await api.get(`/admin/surveys/${id}/export-responses`, {
    responseType: 'blob'
  });
  return response.data;
};

export const updateForumAssociations = async (id: number, action: 'attach' | 'detach' | 'sync', forumIds: number[]) => {
  const response = await api.post(`/admin/surveys/${id}/forums`, {
    action,
    forum_ids: forumIds
  });
  return response.data;
};

export const getAgreement = async (id: number) => {
  const response = await api.get(`/admin/surveys/${id}/agreement`);
  return response.data;
};

// Create and export the service object
const surveysService = {
  list: getSurveys,
  get: getSurveyById,
  create: createSurvey,
  update: updateSurvey,
  delete: deleteSurvey,
  updateDoctorAccess,
  getAnalytics: getSurveyAnalytics,
  getResponses: getSurveyResponses,
  getDoctorResponses,
  getResponseStats,
  deleteResponse,
  exportResponses,
  updateForumAssociations,
  getAgreement
};

export default surveysService; 