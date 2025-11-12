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
  consultationService,
  patientService,
  userService,
  appointmentService,
} from "../../services";
import toast from "react-hot-toast";

const ConsultationForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([
    { medication: "", dosage: "", frequency: "", duration: "" },
  ]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      patient: "",
      doctor: "",
      appointment: "",
      consultationDate: new Date().toISOString().slice(0, 16),
      chiefComplaint: "",
      symptoms: "",
      diagnosis: "",
      physicalExamination: "",
      bloodPressureSystolic: "",
      bloodPressureDiastolic: "",
      heartRate: "",
      temperature: "",
      weight: "",
      height: "",
      oxygenSaturation: "",
      treatmentPlan: "",
      followUpInstructions: "",
      notes: "",
    },
  });

  const selectedPatient = watch("patient");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      fetchPatientAppointments(selectedPatient);
    }
  }, [selectedPatient]);

  const fetchData = async () => {
    try {
      setInitialLoading(true);
      const [patientsData, doctorsData] = await Promise.all([
        patientService.getPatients({ limit: 1000 }),
        userService.getDoctors(),
      ]);

      console.log("Patients Data:", patientsData);
      console.log("Doctors Data:", doctorsData);

      setPatients(patientsData.data?.patients || []);
      setDoctors(doctorsData.data?.doctors || []);

      if (isEdit) {
        const response = await consultationService.getConsultation(id);
        const consultation = response.consultation;

        const consultationDateTime = new Date(consultation.consultationDate)
          .toISOString()
          .slice(0, 16);

        // Flatten prescriptions
        const prescriptionsData = consultation.prescriptions?.length
          ? consultation.prescriptions
          : [{ medication: "", dosage: "", frequency: "", duration: "" }];

        setPrescriptions(prescriptionsData);

        reset({
          patient: consultation.patient?._id,
          doctor: consultation.doctor?._id,
          appointment: consultation.appointment?._id || "",
          consultationDate: consultationDateTime,
          chiefComplaint: consultation.chiefComplaint || "",
          symptoms: consultation.symptoms?.join(", ") || "",
          diagnosis: consultation.diagnosis || "",
          physicalExamination: consultation.physicalExamination || "",
          bloodPressureSystolic:
            consultation.vitalSigns?.bloodPressure?.systolic || "",
          bloodPressureDiastolic:
            consultation.vitalSigns?.bloodPressure?.diastolic || "",
          heartRate: consultation.vitalSigns?.heartRate || "",
          temperature: consultation.vitalSigns?.temperature || "",
          weight: consultation.vitalSigns?.weight || "",
          height: consultation.vitalSigns?.height || "",
          oxygenSaturation: consultation.vitalSigns?.oxygenSaturation || "",
          treatmentPlan: consultation.treatmentPlan || "",
          followUpInstructions: consultation.followUpInstructions || "",
          notes: consultation.notes || "",
        });
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchPatientAppointments = async (patientId) => {
    try {
      const response = await appointmentService.getAppointments({
        patient: patientId,
        status: "Confirmé",
        limit: 100,
      });
      setAppointments(response.appointments || []);
    } catch (error) {
      console.error("Error fetching appointments:", error);
    }
  };

  const handleAddPrescription = () => {
    setPrescriptions([
      ...prescriptions,
      { medication: "", dosage: "", frequency: "", duration: "" },
    ]);
  };

  const handleRemovePrescription = (index) => {
    if (prescriptions.length > 1) {
      setPrescriptions(prescriptions.filter((_, i) => i !== index));
    }
  };

  const handlePrescriptionChange = (index, field, value) => {
    const updated = [...prescriptions];
    updated[index][field] = value;
    setPrescriptions(updated);
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      // Transform data
      const consultationData = {
        patient: data.patient,
        doctor: data.doctor,
        appointment: data.appointment || undefined,
        consultationDate: new Date(data.consultationDate).toISOString(),
        chiefComplaint: data.chiefComplaint,
        symptoms: data.symptoms
          ? data.symptoms.split(",").map((s) => s.trim())
          : [],
        diagnosis: data.diagnosis,
        physicalExamination: data.physicalExamination,
        vitalSigns: {
          bloodPressure: {
            systolic: data.bloodPressureSystolic
              ? Number(data.bloodPressureSystolic)
              : undefined,
            diastolic: data.bloodPressureDiastolic
              ? Number(data.bloodPressureDiastolic)
              : undefined,
          },
          heartRate: data.heartRate ? Number(data.heartRate) : undefined,
          temperature: data.temperature ? Number(data.temperature) : undefined,
          weight: data.weight ? Number(data.weight) : undefined,
          height: data.height ? Number(data.height) : undefined,
          oxygenSaturation: data.oxygenSaturation
            ? Number(data.oxygenSaturation)
            : undefined,
        },
        prescriptions: prescriptions.filter((p) => p.medication.trim()),
        treatmentPlan: data.treatmentPlan,
        followUpInstructions: data.followUpInstructions,
        notes: data.notes,
      };

      if (isEdit) {
        await consultationService.updateConsultation(id, consultationData);
        toast.success("Consultation modifiée avec succès");
      } else {
        await consultationService.createConsultation(consultationData);
        toast.success("Consultation créée avec succès");
      }

      navigate("/consultations");
    } catch (error) {
      console.error("Error saving consultation:", error);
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

  const patientOptions = patients.map((p) => ({
    value: p._id,
    label: `${p.firstName} ${p.lastName} - ${p.cin}`,
  }));

  const doctorOptions = doctors.map((d) => ({
    value: d._id,
    label: `Dr. ${d.firstName} ${d.lastName}`,
  }));

  const appointmentOptions = [
    { value: "", label: "Aucun rendez-vous lié" },
    ...appointments.map((a) => ({
      value: a._id,
      label: `${new Date(a.appointmentDate).toLocaleDateString()} - ${
        a.startTime
      }`,
    })),
  ];

  if (patients.length === 0 || doctors.length === 0) {
    return (
      <DashboardLayout>
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Nouvelle Consultation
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
                  onClick={() => navigate("/consultations")}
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
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? "Modifier la consultation" : "Nouvelle Consultation"}
          </h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Card>
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Informations générales
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    label="Patient *"
                    options={patientOptions}
                    error={errors.patient?.message}
                    {...register("patient", { required: "Patient requis" })}
                  />

                  <Select
                    label="Médecin *"
                    options={doctorOptions}
                    error={errors.doctor?.message}
                    {...register("doctor", { required: "Médecin requis" })}
                  />

                  <Select
                    label="Rendez-vous lié (optionnel)"
                    options={appointmentOptions}
                    {...register("appointment")}
                  />

                  <Input
                    label="Date et heure *"
                    type="datetime-local"
                    error={errors.consultationDate?.message}
                    {...register("consultationDate", {
                      required: "Date requise",
                    })}
                  />
                </div>
              </div>

              {/* Chief Complaint & Symptoms */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Motif et symptômes
                </h2>
                <div className="space-y-4">
                  <Input
                    label="Motif de consultation *"
                    error={errors.chiefComplaint?.message}
                    {...register("chiefComplaint", {
                      required: "Motif requis",
                      maxLength: {
                        value: 300,
                        message: "Maximum 300 caractères",
                      },
                    })}
                  />

                  <Input
                    label="Symptômes (séparés par des virgules)"
                    placeholder="Fièvre, Toux, Maux de tête..."
                    {...register("symptoms")}
                  />
                </div>
              </div>

              {/* Vital Signs */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Signes vitaux
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <Input
                    label="Tension systolique (mmHg)"
                    type="number"
                    placeholder="120"
                    {...register("bloodPressureSystolic")}
                  />

                  <Input
                    label="Tension diastolique (mmHg)"
                    type="number"
                    placeholder="80"
                    {...register("bloodPressureDiastolic")}
                  />

                  <Input
                    label="Fréquence cardiaque (bpm)"
                    type="number"
                    placeholder="70"
                    {...register("heartRate")}
                  />

                  <Input
                    label="Température (°C)"
                    type="number"
                    step="0.1"
                    placeholder="37.0"
                    {...register("temperature")}
                  />

                  <Input
                    label="Poids (kg)"
                    type="number"
                    step="0.1"
                    placeholder="70"
                    {...register("weight")}
                  />

                  <Input
                    label="Taille (cm)"
                    type="number"
                    placeholder="170"
                    {...register("height")}
                  />

                  <Input
                    label="Saturation O2 (%)"
                    type="number"
                    placeholder="98"
                    {...register("oxygenSaturation")}
                  />
                </div>
              </div>

              {/* Physical Examination */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Examen physique
                </h2>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="4"
                  placeholder="Résultats de l'examen physique..."
                  {...register("physicalExamination", {
                    maxLength: {
                      value: 1000,
                      message: "Maximum 1000 caractères",
                    },
                  })}
                />
                {errors.physicalExamination && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.physicalExamination.message}
                  </p>
                )}
              </div>

              {/* Diagnosis */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Diagnostic
                </h2>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Diagnostic médical..."
                  {...register("diagnosis", {
                    required: "Diagnostic requis",
                    maxLength: {
                      value: 500,
                      message: "Maximum 500 caractères",
                    },
                  })}
                />
                {errors.diagnosis && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.diagnosis.message}
                  </p>
                )}
              </div>

              {/* Prescriptions */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-gray-900">
                    Ordonnance
                  </h2>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={handleAddPrescription}
                  >
                    + Ajouter un médicament
                  </Button>
                </div>
                <div className="space-y-4">
                  {prescriptions.map((prescription, index) => (
                    <div
                      key={index}
                      className="flex gap-4 items-start p-4 bg-gray-50 rounded-lg"
                    >
                      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                          type="text"
                          placeholder="Nom du médicament"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={prescription.medication}
                          onChange={(e) =>
                            handlePrescriptionChange(
                              index,
                              "medication",
                              e.target.value
                            )
                          }
                        />
                        <input
                          type="text"
                          placeholder="Dosage (ex: 500mg)"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={prescription.dosage}
                          onChange={(e) =>
                            handlePrescriptionChange(
                              index,
                              "dosage",
                              e.target.value
                            )
                          }
                        />
                        <input
                          type="text"
                          placeholder="Fréquence (ex: 3 fois/jour)"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={prescription.frequency}
                          onChange={(e) =>
                            handlePrescriptionChange(
                              index,
                              "frequency",
                              e.target.value
                            )
                          }
                        />
                        <input
                          type="text"
                          placeholder="Durée (ex: 7 jours)"
                          className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          value={prescription.duration}
                          onChange={(e) =>
                            handlePrescriptionChange(
                              index,
                              "duration",
                              e.target.value
                            )
                          }
                        />
                      </div>
                      {prescriptions.length > 1 && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => handleRemovePrescription(index)}
                        >
                          Retirer
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Treatment Plan */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Plan de traitement
                </h2>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Plan de traitement détaillé..."
                  {...register("treatmentPlan")}
                />
              </div>

              {/* Follow-up Instructions */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Instructions de suivi
                </h2>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Instructions pour le patient..."
                  {...register("followUpInstructions")}
                />
              </div>

              {/* Notes */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Notes
                </h2>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="2"
                  placeholder="Notes additionnelles..."
                  {...register("notes")}
                />
              </div>
            </div>
          </Card>

          <div className="flex justify-end gap-4 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/consultations")}
              disabled={loading}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Enregistrement..." : isEdit ? "Modifier" : "Créer"}
            </Button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default ConsultationForm;
