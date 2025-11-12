import apiClient from "./api";

// Re-export individual services
export { default as authService } from "./authService";
export { default as patientService } from "./patientService";
export { default as appointmentService } from "./appointmentService";
export { default as consultationService } from "./consultationService";
export { default as paymentService } from "./paymentService";
export { settingsService } from "./settingsService";

export const userService = {
  // Get all users
  getUsers: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient.get(`/users?${queryString}`);
  },

  // Get single user
  getUser: async (id) => {
    return await apiClient.get(`/users/${id}`);
  },

  // Get all doctors
  getDoctors: async () => {
    return await apiClient.get("/users/doctors");
  },

  // Update user
  updateUser: async (id, userData) => {
    return await apiClient.put(`/users/${id}`, userData);
  },

  // Delete user
  deleteUser: async (id) => {
    return await apiClient.delete(`/users/${id}`);
  },

  // Toggle user status
  toggleUserStatus: async (id) => {
    return await apiClient.put(`/users/${id}/toggle-status`);
  },
};

export const dashboardService = {
  // Get dashboard stats
  getStats: async () => {
    return await apiClient.get("/dashboard/stats");
  },

  // Get dashboard stats (alias)
  getDashboardStats: async () => {
    return await apiClient.get("/dashboard/stats");
  },

  // Get chart data
  getChartData: async () => {
    return await apiClient.get("/dashboard/charts");
  },

  // Get recent activity
  getRecentActivity: async (limit = 10) => {
    return await apiClient.get(`/dashboard/recent-activity?limit=${limit}`);
  },
};

export const searchService = {
  // Global search
  globalSearch: async (query) => {
    return await apiClient.get(`/search?query=${query}`);
  },

  // Search patients
  searchPatients: async (query) => {
    return await apiClient.get(`/search/patients?query=${query}`);
  },

  // Search doctors
  searchDoctors: async (query) => {
    return await apiClient.get(`/search/doctors?query=${query}`);
  },
};
