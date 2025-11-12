import apiClient from "./api";

export const authService = {
  // Login
  login: async (credentials) => {
    console.log("AuthService: Sending login request with", credentials.email);
    const response = await apiClient.post("/auth/login", credentials);
    console.log("AuthService: Received response", response);
    if (response.success && response.data?.token) {
      console.log("AuthService: Saving token and user to localStorage");
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));
    } else {
      console.error("AuthService: Invalid response structure", response);
    }
    return response;
  },

  // Register (Admin only)
  register: async (userData) => {
    return await apiClient.post("/auth/register", userData);
  },

  // Logout
  logout: async () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    return await apiClient.post("/auth/logout");
  },

  // Get current user
  getCurrentUser: async () => {
    return await apiClient.get("/auth/me");
  },

  // Forgot password
  forgotPassword: async (email) => {
    return await apiClient.post("/auth/forgot-password", { email });
  },

  // Reset password
  resetPassword: async (token, password) => {
    return await apiClient.put(`/auth/reset-password/${token}`, { password });
  },

  // Update password
  updatePassword: async (passwords) => {
    return await apiClient.put("/auth/update-password", passwords);
  },
};

export default authService;
