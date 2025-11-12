import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Table from "../../components/common/Table";
import Pagination from "../../components/common/Pagination";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import Modal from "../../components/common/Modal";
import Badge from "../../components/common/Badge";
import { patientService } from "../../services";
import { formatDate, calculateAge } from "../../utils/helpers";
import { FiEdit, FiTrash2, FiEye, FiSearch } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const PatientList = () => {
  const navigate = useNavigate();
  const { isAdmin, isSecretary } = useAuth();
  const canModify = isAdmin || isSecretary; // Only Admin & Secrétaire can create/edit/delete
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    patient: null,
  });

  useEffect(() => {
    fetchPatients();
  }, [page, searchTerm]);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10,
        search: searchTerm,
      };
      const response = await patientService.getPatients(params);
      setPatients(response.data?.patients || []);
      setTotalPages(response.data?.pagination?.pages || 1);
    } catch (error) {
      toast.error("Erreur lors du chargement des patients");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await patientService.deletePatient(deleteModal.patient._id);
      toast.success("Patient supprimé avec succès");
      setDeleteModal({ open: false, patient: null });
      fetchPatients();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Erreur lors de la suppression"
      );
    }
  };

  const columns = [
    {
      key: "cin",
      label: "CIN",
      render: (patient) => patient.cin || "-",
    },
    {
      key: "name",
      label: "Nom Complet",
      render: (patient) => `${patient.firstName} ${patient.lastName}`,
    },
    {
      key: "dateOfBirth",
      label: "Date de naissance",
      render: (patient) => (
        <div>
          <div>{formatDate(patient.dateOfBirth)}</div>
          <div className="text-xs text-gray-500">
            {calculateAge(patient.dateOfBirth)} ans
          </div>
        </div>
      ),
    },
    {
      key: "gender",
      label: "Genre",
      render: (patient) => patient.gender,
    },
    {
      key: "phone",
      label: "Téléphone",
      render: (patient) => patient.phone,
    },
    {
      key: "bloodGroup",
      label: "Groupe Sanguin",
      render: (patient) => (
        <Badge variant="info">{patient.bloodGroup || "-"}</Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (patient) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => navigate(`/patients/${patient._id}`)}
            className="p-1 text-blue-600 hover:bg-blue-50 rounded"
            title="Voir détails"
          >
            <FiEye size={18} />
          </button>
          {canModify && (
            <>
              <button
                onClick={() => navigate(`/patients/${patient._id}/edit`)}
                className="p-1 text-green-600 hover:bg-green-50 rounded"
                title="Modifier"
              >
                <FiEdit size={18} />
              </button>
              <button
                onClick={() => setDeleteModal({ open: true, patient })}
                className="p-1 text-red-600 hover:bg-red-50 rounded"
                title="Supprimer"
              >
                <FiTrash2 size={18} />
              </button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Patients</h1>
            <p className="text-gray-600">Gérer tous les patients</p>
          </div>
          {canModify && (
            <Button onClick={() => navigate("/patients/new")}>
              Nouveau Patient
            </Button>
          )}
        </div>

        {/* Search */}
        <Card>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Rechercher par nom, CIN, téléphone..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </Card>

        {/* Table */}
        <Card>
          {loading ? (
            <Loading />
          ) : (
            <>
              <Table
                columns={columns}
                data={patients}
                emptyMessage="Aucun patient trouvé"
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

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, patient: null })}
        title="Confirmer la suppression"
      >
        <div className="space-y-4">
          <p>
            Êtes-vous sûr de vouloir supprimer le patient{" "}
            <strong>
              {deleteModal.patient?.firstName} {deleteModal.patient?.lastName}
            </strong>
            ?
          </p>
          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => setDeleteModal({ open: false, patient: null })}
            >
              Annuler
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Supprimer
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default PatientList;
