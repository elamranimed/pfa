import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import { patientService } from "../../services";
import { GENDER_OPTIONS, BLOOD_GROUP_OPTIONS } from "../../utils/constants";
import toast from "react-hot-toast";

const PatientForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  useEffect(() => {
    if (isEdit) {
      fetchPatient();
    }
  }, [id]);

  const fetchPatient = async () => {
    try {
      const response = await patientService.getPatient(id);
      const patient = response.data?.patient;
      reset({
        ...patient,
        dateOfBirth: patient.dateOfBirth?.split("T")[0],
      });
    } catch (error) {
      toast.error("Erreur lors du chargement du patient");
      navigate("/patients");
    } finally {
      setInitialLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      if (isEdit) {
        await patientService.updatePatient(id, data);
        toast.success("Patient modifié avec succès");
      } else {
        await patientService.createPatient(data);
        toast.success("Patient créé avec succès");
      }
      navigate("/patients");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Erreur lors de l'enregistrement"
      );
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

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? "Modifier Patient" : "Nouveau Patient"}
          </h1>
          <p className="text-gray-600">
            {isEdit
              ? "Modifier les informations du patient"
              : "Ajouter un nouveau patient"}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Personal Information */}
          <Card title="Informations personnelles">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Prénom"
                error={errors.firstName?.message}
                {...register("firstName", { required: "Prénom est requis" })}
              />
              <Input
                label="Nom"
                error={errors.lastName?.message}
                {...register("lastName", { required: "Nom est requis" })}
              />
              <Input
                label="CIN"
                error={errors.cin?.message}
                {...register("cin", { required: "CIN est requis" })}
              />
              <Input
                label="Date de naissance"
                type="date"
                error={errors.dateOfBirth?.message}
                {...register("dateOfBirth", {
                  required: "Date de naissance est requise",
                })}
              />
              <Select
                label="Genre"
                options={GENDER_OPTIONS}
                error={errors.gender?.message}
                {...register("gender", { required: "Genre est requis" })}
              />
              <Select
                label="Groupe Sanguin"
                options={BLOOD_GROUP_OPTIONS}
                error={errors.bloodGroup?.message}
                {...register("bloodGroup")}
              />
            </div>
          </Card>

          {/* Contact Information */}
          <Card title="Informations de contact">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Téléphone"
                error={errors.phone?.message}
                {...register("phone", { required: "Téléphone est requis" })}
              />
              <Input
                label="Email"
                type="email"
                error={errors.email?.message}
                {...register("email")}
              />
              <div className="md:col-span-2">
                <Input
                  label="Adresse"
                  error={errors.address?.message}
                  {...register("address", { required: "Adresse est requise" })}
                />
              </div>
            </div>
          </Card>

          {/* Medical Information */}
          <Card title="Informations médicales">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Allergies
                </label>
                <textarea
                  placeholder="Liste des allergies (séparées par des virgules)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows="3"
                  {...register("allergies")}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maladies chroniques
                </label>
                <textarea
                  placeholder="Liste des maladies chroniques (séparées par des virgules)"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows="3"
                  {...register("chronicDiseases")}
                />
              </div>
            </div>
          </Card>

          {/* Emergency Contact */}
          <Card title="Contact d'urgence">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nom du contact"
                {...register("emergencyContact.name")}
              />
              <Input
                label="Téléphone du contact"
                {...register("emergencyContact.phone")}
              />
              <Input
                label="Relation"
                placeholder="ex: Époux(se), Parent, Ami(e)"
                {...register("emergencyContact.relationship")}
              />
            </div>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/patients")}
            >
              Annuler
            </Button>
            <Button type="submit" loading={loading}>
              {isEdit ? "Modifier" : "Créer"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default PatientForm;
