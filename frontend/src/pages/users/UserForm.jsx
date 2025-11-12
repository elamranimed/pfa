import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import { userService, authService } from "../../services";
import toast from "react-hot-toast";

const UserForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "Secrétaire",
      phone: "",
      specialization: "",
    },
  });

  const selectedRole = watch("role");

  useEffect(() => {
    if (isEdit) {
      fetchUser();
    }
  }, [id]);

  const fetchUser = async () => {
    try {
      setInitialLoading(true);
      const response = await userService.getUser(id);
      const user = response.data?.user;
      reset({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone || "",
        specialization: user.specialization || "",
      });
    } catch (error) {
      toast.error("Erreur lors du chargement");
      console.error("Error:", error);
    } finally {
      setInitialLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Validate passwords match for new users
      if (!isEdit && data.password !== data.confirmPassword) {
        toast.error("Les mots de passe ne correspondent pas");
        return;
      }

      const userData = {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        role: data.role,
        phone: data.phone,
        specialization: data.role === "Médecin" ? data.specialization : null,
      };

      if (!isEdit) {
        userData.password = data.password;
      }

      if (isEdit) {
        await userService.updateUser(id, userData);
        toast.success("Utilisateur modifié avec succès");
      } else {
        await authService.register(userData);
        toast.success("Utilisateur créé avec succès");
      }

      navigate("/users");
    } catch (error) {
      console.error("Error saving user:", error);
      toast.error(error.message || "Erreur lors de l'enregistrement");
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <DashboardLayout>
        <Loading fullScreen />
      </DashboardLayout>
    );
  }

  const roleOptions = [
    { value: "Admin", label: "Administrateur" },
    { value: "Médecin", label: "Médecin" },
    { value: "Secrétaire", label: "Secrétaire" },
  ];

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? "Modifier l'utilisateur" : "Nouvel Utilisateur"}
          </h1>
          <p className="text-gray-600">
            {isEdit
              ? "Modifier les informations de l'utilisateur"
              : "Créer un nouveau compte utilisateur"}
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Prénom"
                placeholder="Prénom"
                error={errors.firstName?.message}
                {...register("firstName", {
                  required: "Prénom requis",
                })}
              />

              <Input
                label="Nom"
                placeholder="Nom"
                error={errors.lastName?.message}
                {...register("lastName", {
                  required: "Nom requis",
                })}
              />
            </div>

            <Input
              label="Email"
              type="email"
              placeholder="email@example.com"
              error={errors.email?.message}
              {...register("email", {
                required: "Email requis",
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: "Email invalide",
                },
              })}
            />

            {!isEdit && (
              <>
                <Input
                  label="Mot de passe"
                  type="password"
                  placeholder="••••••••"
                  error={errors.password?.message}
                  {...register("password", {
                    required: "Mot de passe requis",
                    minLength: {
                      value: 6,
                      message: "Minimum 6 caractères",
                    },
                  })}
                />

                <Input
                  label="Confirmer le mot de passe"
                  type="password"
                  placeholder="••••••••"
                  error={errors.confirmPassword?.message}
                  {...register("confirmPassword", {
                    required: "Confirmation requise",
                  })}
                />
              </>
            )}

            <Select
              label="Rôle"
              options={roleOptions}
              error={errors.role?.message}
              {...register("role", {
                required: "Rôle requis",
              })}
            />

            <Input
              label="Téléphone"
              type="tel"
              placeholder="0612345678"
              error={errors.phone?.message}
              {...register("phone")}
            />

            {selectedRole === "Médecin" && (
              <Input
                label="Spécialisation"
                placeholder="ex: Cardiologie, Pédiatrie, etc."
                error={errors.specialization?.message}
                {...register("specialization", {
                  required:
                    selectedRole === "Médecin"
                      ? "Spécialisation requise pour un médecin"
                      : false,
                })}
              />
            )}

            <div className="flex justify-end space-x-3 pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate("/users")}
              >
                Annuler
              </Button>
              <Button type="submit" loading={loading}>
                {isEdit ? "Modifier" : "Créer"}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default UserForm;
