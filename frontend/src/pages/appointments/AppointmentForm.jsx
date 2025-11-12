import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import {
  appointmentService,
  patientService,
  userService,
} from "../../services";
import {
  APPOINTMENT_TYPE_OPTIONS,
  APPOINTMENT_STATUS_OPTIONS,
} from "../../utils/constants";
import toast from "react-hot-toast";

const AppointmentForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(isEdit);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm();

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [patientsData, doctorsData] = await Promise.all([
        patientService.getPatients({ limit: 1000 }),
        userService.getDoctors(),
      ]);

      setPatients(patientsData.data?.patients || []);
      setDoctors(doctorsData.data?.doctors || []);

      if (isEdit) {
        const response = await appointmentService.getAppointment(id);
        const appointment = response.data?.appointment;

        // Combine appointmentDate and startTime for datetime-local input
        const dateTimeString = `${appointment.appointmentDate.split("T")[0]}T${
          appointment.startTime
        }`;

        reset({
          patient: appointment.patient?._id,
          doctor: appointment.doctor?._id,
          date: dateTimeString,
          type: appointment.type,
          status: appointment.status,
          reason: appointment.reason,
          notes: appointment.notes,
        });
      }
    } catch (error) {
      toast.error("Erreur lors du chargement des données");
      console.error("Error:", error);
    } finally {
      setInitialLoading(false);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Parse datetime-local into appointmentDate, startTime, endTime
      const datetime = new Date(data.date);
      const hours = datetime.getHours().toString().padStart(2, "0");
      const minutes = datetime.getMinutes().toString().padStart(2, "0");
      const startTime = `${hours}:${minutes}`;

      // Calculate end time (default 30 min duration)
      const endDateTime = new Date(datetime.getTime() + 30 * 60000);
      const endHours = endDateTime.getHours().toString().padStart(2, "0");
      const endMinutes = endDateTime.getMinutes().toString().padStart(2, "0");
      const endTime = `${endHours}:${endMinutes}`;

      const appointmentData = {
        patient: data.patient,
        doctor: data.doctor,
        appointmentDate: datetime.toISOString().split("T")[0],
        startTime,
        endTime,
        duration: 30,
        reason: data.reason,
        type: data.type,
        status: data.status,
        notes: data.notes,
      };

      if (isEdit) {
        await appointmentService.updateAppointment(id, appointmentData);
        toast.success("Rendez-vous modifié avec succès");
      } else {
        await appointmentService.createAppointment(appointmentData);
        toast.success("Rendez-vous créé avec succès");
      }
      navigate("/appointments");
    } catch (error) {
      toast.error(error.message || "Erreur lors de l'enregistrement");
      console.error("Error:", error);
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

  const patientOptions = patients.map((p) => ({
    value: p._id,
    label: `${p.firstName} ${p.lastName} - ${p.cin}`,
  }));

  const doctorOptions = doctors.map((d) => ({
    value: d._id,
    label: `Dr. ${d.firstName} ${d.lastName}`,
  }));

  // Check if we have patients and doctors
  if (patients.length === 0 || doctors.length === 0) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Nouveau Rendez-vous
            </h1>
          </div>
          <Card>
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                {patients.length === 0 && doctors.length === 0
                  ? "Vous devez d'abord créer des patients et des médecins."
                  : patients.length === 0
                  ? "Vous devez d'abord créer au moins un patient."
                  : "Aucun médecin disponible dans le système."}
              </p>
              <div className="flex justify-center space-x-4">
                {patients.length === 0 && (
                  <Button onClick={() => navigate("/patients/new")}>
                    Créer un patient
                  </Button>
                )}
                <Button
                  variant="secondary"
                  onClick={() => navigate("/appointments")}
                >
                  Retour
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? "Modifier Rendez-vous" : "Nouveau Rendez-vous"}
          </h1>
          <p className="text-gray-600">
            {isEdit
              ? "Modifier les informations du rendez-vous"
              : "Planifier un nouveau rendez-vous"}
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Card title="Informations du rendez-vous">
            <div className="space-y-4">
              <Select
                label="Patient"
                options={patientOptions}
                error={errors.patient?.message}
                {...register("patient", { required: "Patient est requis" })}
              />

              <Select
                label="Médecin"
                options={doctorOptions}
                error={errors.doctor?.message}
                {...register("doctor", { required: "Médecin est requis" })}
              />

              <Input
                label="Date et Heure"
                type="datetime-local"
                error={errors.date?.message}
                {...register("date", { required: "Date est requise" })}
              />

              <Select
                label="Type"
                options={APPOINTMENT_TYPE_OPTIONS}
                error={errors.type?.message}
                {...register("type", { required: "Type est requis" })}
              />

              <Select
                label="Statut"
                options={APPOINTMENT_STATUS_OPTIONS}
                error={errors.status?.message}
                {...register("status", { required: "Statut est requis" })}
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Motif de consultation
                </label>
                <textarea
                  placeholder="Décrivez le motif du rendez-vous..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows="4"
                  {...register("reason", { required: "Motif est requis" })}
                />
                {errors.reason && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.reason.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  placeholder="Notes additionnelles..."
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  rows="3"
                  {...register("notes")}
                />
              </div>
            </div>
          </Card>

          {/* Actions */}
          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/appointments")}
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

export default AppointmentForm;
