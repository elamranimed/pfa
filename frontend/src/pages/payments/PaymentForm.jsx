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
  paymentService,
  patientService,
  consultationService,
} from "../../services";
import toast from "react-hot-toast";

const PaymentForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [patients, setPatients] = useState([]);
  const [consultations, setConsultations] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      patient: "",
      consultation: "",
      amount: "",
      paymentDate: new Date().toISOString().slice(0, 16),
      paymentMethod: "Espèces",
      status: "Payé",
      transactionId: "",
      description: "",
      notes: "",
    },
  });

  const selectedPatient = watch("patient");

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      fetchPatientConsultations(selectedPatient);
    }
  }, [selectedPatient]);

  const fetchData = async () => {
    try {
      setInitialLoading(true);
      const patientsData = await patientService.getPatients({ limit: 1000 });
      setPatients(patientsData.data?.patients || []);

      if (isEdit) {
        const response = await paymentService.getPayment(id);
        const payment = response.data?.payment;

        const paymentDateTime = new Date(payment.paymentDate)
          .toISOString()
          .slice(0, 16);

        reset({
          patient: payment.patient?._id,
          consultation: payment.consultation?._id || "",
          amount: payment.amount,
          paymentDate: paymentDateTime,
          paymentMethod: payment.paymentMethod,
          status: payment.status,
          transactionId: payment.transactionId || "",
          description: payment.description || "",
          notes: payment.notes || "",
        });

        // Fetch consultations for the patient
        if (payment.patient?._id) {
          await fetchPatientConsultations(payment.patient._id);
        }
      }
    } catch (error) {
      console.error("Error fetching data:", error);
      toast.error("Erreur lors du chargement des données");
    } finally {
      setInitialLoading(false);
    }
  };

  const fetchPatientConsultations = async (patientId) => {
    try {
      const response = await consultationService.getConsultations({
        patient: patientId,
        limit: 100,
      });
      setConsultations(response.data?.consultations || []);
    } catch (error) {
      console.error("Error fetching consultations:", error);
    }
  };

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const paymentData = {
        patient: data.patient,
        consultation: data.consultation || undefined,
        amount: Number(data.amount),
        paymentDate: new Date(data.paymentDate).toISOString(),
        paymentMethod: data.paymentMethod,
        status: data.status,
        transactionId: data.transactionId || undefined,
        description: data.description || undefined,
        notes: data.notes || undefined,
      };

      if (isEdit) {
        await paymentService.updatePayment(id, paymentData);
        toast.success("Paiement modifié avec succès");
      } else {
        await paymentService.createPayment(paymentData);
        toast.success("Paiement créé avec succès");
      }

      navigate("/payments");
    } catch (error) {
      console.error("Error saving payment:", error);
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

  const consultationOptions = [
    { value: "", label: "Aucune consultation liée" },
    ...consultations.map((c) => ({
      value: c._id,
      label: `${new Date(
        c.consultationDate
      ).toLocaleDateString()} - ${c.diagnosis?.substring(0, 50)}`,
    })),
  ];

  const paymentMethodOptions = [
    { value: "Espèces", label: "Espèces" },
    { value: "Carte bancaire", label: "Carte bancaire" },
    { value: "Chèque", label: "Chèque" },
    { value: "Virement", label: "Virement" },
    { value: "Autre", label: "Autre" },
  ];

  const statusOptions = [
    { value: "Payé", label: "Payé" },
    { value: "Annulé", label: "Annulé" },
    { value: "Remboursé", label: "Remboursé" },
  ];

  if (patients.length === 0) {
    return (
      <DashboardLayout>
        <div className="max-w-3xl mx-auto space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Nouveau Paiement
            </h1>
          </div>
          <Card>
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                Vous devez d'abord créer au moins un patient.
              </p>
              <div className="flex justify-center space-x-4">
                <Button onClick={() => navigate("/patients/new")}>
                  Créer un patient
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => navigate("/payments")}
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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? "Modifier le paiement" : "Nouveau Paiement"}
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
                    label="Consultation liée (optionnel)"
                    options={consultationOptions}
                    {...register("consultation")}
                  />

                  <Input
                    label="Montant (DH) *"
                    type="number"
                    step="0.01"
                    placeholder="200.00"
                    error={errors.amount?.message}
                    {...register("amount", {
                      required: "Montant requis",
                      min: {
                        value: 0,
                        message: "Le montant doit être positif",
                      },
                    })}
                  />

                  <Input
                    label="Date et heure *"
                    type="datetime-local"
                    error={errors.paymentDate?.message}
                    {...register("paymentDate", {
                      required: "Date requise",
                    })}
                  />

                  <Select
                    label="Méthode de paiement *"
                    options={paymentMethodOptions}
                    error={errors.paymentMethod?.message}
                    {...register("paymentMethod", {
                      required: "Méthode de paiement requise",
                    })}
                  />

                  <Select
                    label="Statut *"
                    options={statusOptions}
                    error={errors.status?.message}
                    {...register("status", { required: "Statut requis" })}
                  />

                  <Input
                    label="ID de transaction (optionnel)"
                    placeholder="TXN-123456"
                    disabled={isEdit}
                    {...register("transactionId", {
                      maxLength: {
                        value: 100,
                        message: "Maximum 100 caractères",
                      },
                    })}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  Description
                </h2>
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows="3"
                  placeholder="Description du paiement..."
                  {...register("description", {
                    maxLength: {
                      value: 200,
                      message: "Maximum 200 caractères",
                    },
                  })}
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.description.message}
                  </p>
                )}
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
                  {...register("notes", {
                    maxLength: {
                      value: 300,
                      message: "Maximum 300 caractères",
                    },
                  })}
                />
                {errors.notes && (
                  <p className="mt-1 text-sm text-red-600">
                    {errors.notes.message}
                  </p>
                )}
              </div>

              {/* Invoice Number Info (if edit mode) */}
              {isEdit && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Note:</strong> Le numéro de facture et l'ID de
                    transaction sont générés automatiquement lors de la création
                    et ne peuvent pas être modifiés.
                  </p>
                </div>
              )}
            </div>
          </Card>

          <div className="flex justify-end gap-4 mt-6">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate("/payments")}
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

export default PaymentForm;
