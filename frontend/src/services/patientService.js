import apiClient from "./api";

export const patientService = {
  // Get all patients
  getPatients: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient.get(`/patients?${queryString}`);
  },

  // Get single patient
  getPatient: async (id) => {
    return await apiClient.get(`/patients/${id}`);
  },

  // Create patient
  createPatient: async (patientData) => {
    return await apiClient.post("/patients", patientData);
  },

  // Update patient
  updatePatient: async (id, patientData) => {
    return await apiClient.put(`/patients/${id}`, patientData);
  },

  // Delete patient
  deletePatient: async (id) => {
    return await apiClient.delete(`/patients/${id}`);
  },

  // Get patient history
  getPatientHistory: async (id) => {
    return await apiClient.get(`/patients/${id}/history`);
  },

  // Get patient statistics
  getPatientStats: async () => {
    return await apiClient.get("/patients/stats");
  },
};

export default patientService;
