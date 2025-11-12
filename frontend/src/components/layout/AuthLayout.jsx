import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const AuthLayout = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4 transition-colors duration-200">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-primary-600 dark:text-primary-400">
            Cabinet Médical
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-2">Système de Gestion</p>
        </div>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
