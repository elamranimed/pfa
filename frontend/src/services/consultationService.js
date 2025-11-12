import apiClient from "./api";

export const consultationService = {
  // Get all consultations
  getConsultations: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient.get(`/consultations?${queryString}`);
  },

  // Get single consultation
  getConsultation: async (id) => {
    return await apiClient.get(`/consultations/${id}`);
  },

  // Create consultation
  createConsultation: async (consultationData) => {
    return await apiClient.post("/consultations", consultationData);
  },

  // Update consultation
  updateConsultation: async (id, consultationData) => {
    return await apiClient.put(`/consultations/${id}`, consultationData);
  },

  // Delete consultation
  deleteConsultation: async (id) => {
    return await apiClient.delete(`/consultations/${id}`);
  },

  // Get patient consultation history
  getPatientConsultationHistory: async (patientId) => {
    return await apiClient.get(`/consultations/patient/${patientId}/history`);
  },

  // Get consultation statistics
  getConsultationStats: async () => {
    return await apiClient.get("/consultations/stats");
  },
};

export default consultationService;
