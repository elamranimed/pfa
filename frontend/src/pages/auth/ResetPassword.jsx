import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import AuthLayout from "../../components/layout/AuthLayout";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import { authService } from "../../services";
import { FiLock } from "react-icons/fi";
import toast from "react-hot-toast";

const ResetPassword = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm();
  const navigate = useNavigate();
  const { token } = useParams();
  const [loading, setLoading] = useState(false);
  const password = watch("password");

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      await authService.resetPassword(token, data.password);
      toast.success("Mot de passe réinitialisé avec succès!");
      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Erreur lors de la réinitialisation"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Nouveau mot de passe
        </h2>
        <p className="text-gray-600 dark:text-gray-300 mb-6">Entrez votre nouveau mot de passe</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Nouveau mot de passe"
            type="password"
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

          <Input
            label="Confirmer le mot de passe"
            type="password"
            icon={<FiLock />}
            placeholder="••••••••"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword", {
              required: "Confirmation est requise",
              validate: (value) =>
                value === password || "Les mots de passe ne correspondent pas",
            })}
          />

          <Button type="submit" fullWidth loading={loading}>
            Réinitialiser
          </Button>
        </form>
      </div>
    </AuthLayout>
  );
};

export default ResetPassword;
