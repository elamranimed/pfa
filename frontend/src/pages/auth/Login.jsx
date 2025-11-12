import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import ThemeToggle from "../../components/common/ThemeToggle";
import { FiMail, FiLock, FiEye, FiEyeOff } from "react-icons/fi";

const Login = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const onSubmit = async (data, e) => {
    e?.preventDefault();
    try {
      setLoading(true);
      console.log("Attempting login with:", data.email);
      const response = await login(data);
      console.log("Login response:", response);
      navigate("/dashboard");
    } catch (error) {
      console.error("Login failed:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSubmit(onSubmit)(e);
  };

  return (
    <AuthLayout>
      <ThemeToggle />
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Connexion</h2>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            icon={<FiMail />}
            placeholder="votre@email.com"
            error={errors.email?.message}
            {...register("email", {
              required: "Email est requis",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Email invalide",
              },
            })}
          />

          <div className="relative">
            <Input
              label="Mot de passe"
              type={showPassword ? "text" : "password"}
              icon={<FiLock />}
              placeholder="••••••••"
              error={errors.password?.message}
              {...register("password", {
                required: "Mot de passe est requis",
                minLength: {
                  value: 6,
                  message: "Minimum 6 caractères",
                },
              })}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-9 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            >
              {showPassword ? <FiEyeOff size={20} /> : <FiEye size={20} />}
            </button>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center">
              <input
                type="checkbox"
                className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
              />
              <span className="ml-2 text-sm text-gray-600 dark:text-gray-300">Se souvenir</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300"
            >
              Mot de passe oublié?
            </Link>
          </div>

          <Button type="submit" fullWidth loading={loading}>
            Se connecter
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
};

export default Login;
