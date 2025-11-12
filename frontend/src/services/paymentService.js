import apiClient from "./api";

export const paymentService = {
  // Get all payments
  getPayments: async (params = {}) => {
    const queryString = new URLSearchParams(params).toString();
    return await apiClient.get(`/payments?${queryString}`);
  },

  // Get single payment
  getPayment: async (id) => {
    return await apiClient.get(`/payments/${id}`);
  },

  // Create payment
  createPayment: async (paymentData) => {
    return await apiClient.post("/payments", paymentData);
  },

  // Update payment
  updatePayment: async (id, paymentData) => {
    return await apiClient.put(`/payments/${id}`, paymentData);
  },

  // Get patient payment history
  getPatientPaymentHistory: async (patientId) => {
    return await apiClient.get(`/payments/patient/${patientId}/history`);
  },

  // Get payment statistics
  getPaymentStats: async () => {
    return await apiClient.get("/payments/stats");
  },

  // Get monthly revenue
  getMonthlyRevenue: async (year) => {
    return await apiClient.get(`/payments/revenue/monthly?year=${year}`);
  },
};

export default paymentService;
