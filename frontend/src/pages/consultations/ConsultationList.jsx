import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Table from "../../components/common/Table";
import Pagination from "../../components/common/Pagination";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import { consultationService } from "../../services";
import { formatDateTime } from "../../utils/helpers";
import { FiFileText, FiEye } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const ConsultationList = () => {
  const navigate = useNavigate();
  const { isDoctor, isAdmin } = useAuth();
  const canCreateEdit = isDoctor; // Only Médecin can create/edit consultations
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchConsultations();
  }, [page]);

  const fetchConsultations = async () => {
    try {
      setLoading(true);
      const response = await consultationService.getConsultations({
        page,
        limit: 10,
      });
      setConsultations(response.data?.consultations || []);
      setTotalPages(response.data?.pagination?.pages || 1);
    } catch (error) {
      toast.error("Erreur lors du chargement des consultations");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      key: "date",
      label: "Date",
      render: (consultation) => formatDateTime(consultation.consultationDate),
    },
    {
      key: "patient",
      label: "Patient",
      render: (consultation) => (
        <div>
          <div className="font-medium">
            {consultation.patient?.firstName} {consultation.patient?.lastName}
          </div>
        </div>
      ),
    },
    {
      key: "doctor",
      label: "Médecin",
      render: (consultation) =>
        `Dr. ${consultation.doctor?.firstName} ${consultation.doctor?.lastName}`,
    },
    {
      key: "diagnosis",
      label: "Diagnostic",
      render: (consultation) => (
        <div className="max-w-xs truncate" title={consultation.diagnosis}>
          {consultation.diagnosis || "-"}
        </div>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (consultation) => (
        <button
          onClick={() => navigate(`/consultations/${consultation._id}`)}
          className="p-1 text-blue-600 hover:bg-blue-50 rounded"
          title="Voir détails"
        >
          <FiEye size={18} />
        </button>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Consultations</h1>
            <p className="text-gray-600">Gérer toutes les consultations</p>
          </div>
          {canCreateEdit && (
            <Button onClick={() => navigate("/consultations/new")}>
              <FiFileText className="mr-2" />
              Nouvelle Consultation
            </Button>
          )}
        </div>

        <Card>
          {loading ? (
            <Loading />
          ) : (
            <>
              <Table
                columns={columns}
                data={consultations}
                emptyMessage="Aucune consultation trouvée"
              />
              {totalPages > 1 && (
                <div className="mt-4">
                  <Pagination
                    currentPage={page}
                    totalPages={totalPages}
                    onPageChange={setPage}
                  />
                </div>
              )}
            </>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default ConsultationList;
