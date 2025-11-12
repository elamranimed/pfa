import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import { settingsService } from "../../services";
import toast from "react-hot-toast";
import { FiSave, FiSettings } from "react-icons/fi";

const SettingsPage = () => {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsService.getSettings();
      const settings = response.data?.settings;

      reset({
        cabinetName: settings.cabinetName || "",
        address: settings.address || "",
        city: settings.city || "",
        country: settings.country || "",
        phone: settings.phone || "",
        email: settings.email || "",
        website: settings.website || "",
      });
    } catch (error) {
      toast.error("Erreur lors du chargement des paramètres");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      console.log("Submitting settings:", data);
      const response = await settingsService.updateSettings(data);
      console.log("Settings updated:", response);
      toast.success("Paramètres mis à jour avec succès");
    } catch (error) {
      console.error("Full error:", error);
      console.error("Error response:", error.response);
      toast.error(
        error.response?.data?.message ||
          "Erreur lors de la mise à jour des paramètres"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <FiSettings className="text-3xl text-blue-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Paramètres du Cabinet
            </h1>
            <p className="text-gray-600">
              Gérer les informations du cabinet médical
            </p>
          </div>
        </div>

        <Card>
          {loading ? (
            <Loading />
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {/* Cabinet Information */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
                  Informations générales
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <Input
                      label="Nom du cabinet"
                      placeholder="Cabinet Médical"
                      error={errors.cabinetName?.message}
                      {...register("cabinetName", {
                        required: "Le nom du cabinet est requis",
                        maxLength: {
                          value: 100,
                          message: "Maximum 100 caractères",
                        },
                      })}
                    />
                  </div>

                  <div className="md:col-span-2">
                    <Input
                      label="Adresse"
                      placeholder="123 Avenue Mohammed V"
                      error={errors.address?.message}
                      {...register("address", {
                        maxLength: {
                          value: 200,
                          message: "Maximum 200 caractères",
                        },
                      })}
                    />
                  </div>

                  <Input
                    label="Ville"
                    placeholder="Casablanca"
                    error={errors.city?.message}
                    {...register("city", {
                      maxLength: {
                        value: 100,
                        message: "Maximum 100 caractères",
                      },
                    })}
                  />

                  <Input
                    label="Pays"
                    placeholder="Maroc"
                    error={errors.country?.message}
                    {...register("country", {
                      maxLength: {
                        value: 100,
                        message: "Maximum 100 caractères",
                      },
                    })}
                  />
                </div>
              </div>

              {/* Contact Information */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 pb-2 border-b">
                  Coordonnées
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Téléphone"
                    placeholder="+212 5 22 XX XX XX"
                    error={errors.phone?.message}
                    {...register("phone", {
                      pattern: {
                        value:
                          /^[+]?[(]?[0-9]{1,4}[)]?[-\s.]?[(]?[0-9]{1,4}[)]?[-\s.]?[0-9]{1,9}$/,
                        message: "Numéro de téléphone invalide",
                      },
                    })}
                  />

                  <Input
                    label="Email"
                    type="email"
                    placeholder="contact@cabinet.ma"
                    error={errors.email?.message}
                    {...register("email", {
                      pattern: {
                        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                        message: "Adresse email invalide",
                      },
                    })}
                  />

                  <div className="md:col-span-2">
                    <Input
                      label="Site web (optionnel)"
                      placeholder="https://www.cabinet.ma"
                      error={errors.website?.message}
                      {...register("website", {
                        pattern: {
                          value:
                            /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/,
                          message: "URL invalide",
                        },
                      })}
                    />
                  </div>
                </div>
              </div>

              {/* Information Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  ℹ️ Ces informations seront affichées sur les factures générées
                  pour les patients.
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  loading={submitting}
                  disabled={submitting}
                >
                  <FiSave className="mr-2" />
                  {submitting
                    ? "Enregistrement..."
                    : "Enregistrer les modifications"}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default SettingsPage;
