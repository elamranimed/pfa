import { createContext, useContext, useState, useEffect } from "react";
import { authService } from "../services/authService";
import toast from "react-hot-toast";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is logged in on mount
    const storedUser = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    try {
      console.log("AuthContext: Starting login");
      const response = await authService.login(credentials);
      console.log("AuthContext: Login service returned", response);
      console.log("AuthContext: Setting user", response.data?.user);
      setUser(response.data?.user);
      toast.success("Connexion réussie!");
      return response;
    } catch (error) {
      console.error("AuthContext: Login error", error);
      toast.error(error.message || "Échec de la connexion");
      throw error;
    }
  };

  const logout = async () => {
    try {
      // Clear user state first to trigger immediate UI updates
      setUser(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      // Then call API (but don't wait for it)
      authService.logout().catch(() => {
        // Ignore API errors on logout
      });

      toast.success("Déconnexion réussie");

      // Force redirect to login
      window.location.href = "/login";
    } catch (error) {
      // Still logout locally even if API call fails
      setUser(null);
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
  };

  const register = async (userData) => {
    try {
      const response = await authService.register(userData);
      toast.success("Utilisateur créé avec succès!");
      return response;
    } catch (error) {
      toast.error(error.message || "Échec de la création");
      throw error;
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem("user", JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    login,
    logout,
    register,
    updateUser,
    isAuthenticated: !!user,
    isAdmin: user?.role === "Admin",
    isDoctor: user?.role === "Médecin",
    isSecretary: user?.role === "Secrétaire",
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
