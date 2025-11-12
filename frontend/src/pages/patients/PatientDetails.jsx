import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import Badge from "../../components/common/Badge";
import { patientService } from "../../services";
import { formatDate, calculateAge } from "../../utils/helpers";
import { FiEdit, FiArrowLeft } from "react-icons/fi";
import toast from "react-hot-toast";

const PatientDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatient();
  }, [id]);

  const fetchPatient = async () => {
    try {
      const response = await patientService.getPatient(id);
      setPatient(response.data?.patient);
    } catch (error) {
      toast.error("Erreur lors du chargement du patient");
      navigate("/patients");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Loading fullScreen />
      </DashboardLayout>
    );
  }

  if (!patient) {
    return null;
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="secondary" onClick={() => navigate("/patients")}>
              <FiArrowLeft className="mr-2" />
              Retour
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                {patient.firstName} {patient.lastName}
              </h1>
              <p className="text-gray-600">Détails du patient</p>
            </div>
          </div>
          <Button onClick={() => navigate(`/patients/${id}/edit`)}>
            <FiEdit className="mr-2" />
            Modifier
          </Button>
        </div>

        {/* Personal Information */}
        <Card title="Informations personnelles">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoItem label="CIN" value={patient.cin} />
            <InfoItem label="Genre" value={patient.gender} />
            <InfoItem
              label="Date de naissance"
              value={`${formatDate(patient.dateOfBirth)} (${calculateAge(
                patient.dateOfBirth
              )} ans)`}
            />
            <InfoItem
              label="Groupe Sanguin"
              value={
                patient.bloodGroup ? (
                  <Badge variant="info">{patient.bloodGroup}</Badge>
                ) : (
                  "-"
                )
              }
            />
          </div>
        </Card>

        {/* Contact Information */}
        <Card title="Informations de contact">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoItem label="Téléphone" value={patient.phone} />
            <InfoItem label="Email" value={patient.email || "-"} />
            <div className="md:col-span-2">
              <InfoItem label="Adresse" value={patient.address} />
            </div>
          </div>
        </Card>

        {/* Medical Information */}
        <Card title="Informations médicales">
          <div className="space-y-4">
            <InfoItem
              label="Allergies"
              value={
                patient.allergies?.length > 0
                  ? patient.allergies.join(", ")
                  : "Aucune allergie connue"
              }
            />
            <InfoItem
              label="Maladies chroniques"
              value={
                patient.chronicDiseases?.length > 0
                  ? patient.chronicDiseases.join(", ")
                  : "Aucune maladie chronique connue"
              }
            />
          </div>
        </Card>

        {/* Emergency Contact */}
        {patient.emergencyContact?.name && (
          <Card title="Contact d'urgence">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoItem label="Nom" value={patient.emergencyContact.name} />
              <InfoItem
                label="Téléphone"
                value={patient.emergencyContact.phone}
              />
              <InfoItem
                label="Relation"
                value={patient.emergencyContact.relationship || "-"}
              />
            </div>
          </Card>
        )}

        {/* Metadata */}
        <Card title="Informations système">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InfoItem
              label="Date de création"
              value={formatDate(patient.createdAt)}
            />
            <InfoItem
              label="Dernière modification"
              value={formatDate(patient.updatedAt)}
            />
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

const InfoItem = ({ label, value }) => (
  <div>
    <p className="text-sm font-medium text-gray-500">{label}</p>
    <p className="mt-1 text-sm text-gray-900">{value}</p>
  </div>
);

export default PatientDetails;
