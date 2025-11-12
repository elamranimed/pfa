import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AdminDashboard from "./AdminDashboard";
import DoctorDashboard from "./DoctorDashboard";
import SecretaryDashboard from "./SecretaryDashboard";

const Dashboard = () => {
  const { user } = useAuth();

  if (user?.role === "Admin") {
    return <AdminDashboard />;
  }

  if (user?.role === "Médecin") {
    return <DoctorDashboard />;
  }

  if (user?.role === "Secrétaire") {
    return <SecretaryDashboard />;
  }

  return <Navigate to="/login" replace />;
};

export default Dashboard;
