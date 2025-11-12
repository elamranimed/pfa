import apiClient from "./api";

export const appointmentService = {
  // Get all appointments
  getAppointments: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient.get(`/appointments?${queryString}`);
  },

  // Get single appointment
  getAppointment: async (id) => {
    return await apiClient.get(`/appointments/${id}`);
  },

  // Create appointment
  createAppointment: async (appointmentData) => {
    return await apiClient.post("/appointments", appointmentData);
  },

  // Update appointment
  updateAppointment: async (id, appointmentData) => {
    return await apiClient.put(`/appointments/${id}`, appointmentData);
  },

  // Cancel appointment
  cancelAppointment: async (id, reason) => {
    return await apiClient.put(`/appointments/${id}/cancel`, { reason });
  },

  // Get today's appointments
  getTodayAppointments: async () => {
    return await apiClient.get("/appointments/today");
  },

  // Get doctor schedule
  getDoctorSchedule: async (doctorId, startDate, endDate) => {
    return await apiClient.get(`/appointments/doctor/${doctorId}/schedule`, {
      params: { startDate, endDate },
    });
  },

  // Send reminder
  sendReminder: async (id) => {
    return await apiClient.post(`/appointments/${id}/send-reminder`);
  },
};

export default appointmentService;
