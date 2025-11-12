import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Table from "../../components/common/Table";
import Pagination from "../../components/common/Pagination";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import Badge from "../../components/common/Badge";
import Modal from "../../components/common/Modal";
import { appointmentService } from "../../services";
import { formatDateTime } from "../../utils/helpers";
import { getStatusBadgeVariant } from "../../utils/constants";
import { FiEdit, FiTrash2, FiSearch, FiCalendar } from "react-icons/fi";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";

const AppointmentList = () => {
  const navigate = useNavigate();
  const { isAdmin, isSecretary } = useAuth();
  const canModify = isAdmin || isSecretary; // Only Admin & Secrétaire can create/edit/cancel
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState("");
  const [searchCIN, setSearchCIN] = useState("");
  const [filterDate, setFilterDate] = useState("");
  const [cancelModal, setCancelModal] = useState({
    open: false,
    appointment: null,
  });
  const [cancelReason, setCancelReason] = useState("");

  useEffect(() => {
    fetchAppointments();
  }, [page, filterStatus, searchCIN, filterDate]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 10,
        status: filterStatus,
        cin: searchCIN,
        date: filterDate,
        sort: "-appointmentDate", // Sort by date descending
      };
      const response = await appointmentService.getAppointments(params);
      setAppointments(response.data?.appointments || []);
      setTotalPages(response.data?.pagination?.pages || 1);
    } catch (error) {
      toast.error("Erreur lors du chargement des rendez-vous");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    try {
      await appointmentService.cancelAppointment(
        cancelModal.appointment._id,
        cancelReason
      );
      toast.success("Rendez-vous annulé avec succès");
      setCancelModal({ open: false, appointment: null });
      setCancelReason("");
      fetchAppointments();
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Erreur lors de l'annulation"
      );
    }
  };

  const columns = [
    {
      key: "date",
      label: "Date & Heure",
      render: (appointment) => (
        <div>
          <div className="font-medium">
            {new Date(appointment.appointmentDate).toLocaleDateString("fr-FR")}{" "}
            à {appointment.startTime}
          </div>
        </div>
      ),
    },
    {
      key: "patient",
      label: "Patient",
      render: (appointment) => (
        <div>
          <div className="font-medium">
            {appointment.patient?.firstName} {appointment.patient?.lastName}
          </div>
          <div className="text-xs text-gray-500">
            CIN: {appointment.patient?.cin || "N/A"}
          </div>
          <div className="text-xs text-gray-500">
            {appointment.patient?.phone}
          </div>
        </div>
      ),
    },
    {
      key: "doctor",
      label: "Médecin",
      render: (appointment) => (
        <div>
          Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (appointment) => appointment.type,
    },
    {
      key: "reason",
      label: "Motif",
      render: (appointment) => (
        <div className="max-w-xs truncate" title={appointment.reason}>
          {appointment.reason}
        </div>
      ),
    },
    {
      key: "status",
      label: "Statut",
      render: (appointment) => (
        <Badge variant={getStatusBadgeVariant(appointment.status)}>
          {appointment.status}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (appointment) => (
        <div className="flex items-center space-x-2">
          {canModify && (
            <>
              <button
                onClick={() =>
                  navigate(`/appointments/${appointment._id}/edit`)
                }
                className="p-1 text-green-600 hover:bg-green-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                title="Modifier"
                disabled={
                  appointment.status === "Annulé" ||
                  appointment.status === "Terminé"
                }
              >
                <FiEdit size={18} />
              </button>
              <button
                onClick={() => setCancelModal({ open: true, appointment })}
                className="p-1 text-red-600 hover:bg-red-50 rounded disabled:opacity-50 disabled:cursor-not-allowed"
                title="Annuler"
                disabled={
                  appointment.status === "Annulé" ||
                  appointment.status === "Terminé"
                }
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
            <h1 className="text-2xl font-bold text-gray-900">Rendez-vous</h1>
            <p className="text-gray-600">Gérer tous les rendez-vous</p>
          </div>
          {canModify && (
            <Button onClick={() => navigate("/appointments/new")}>
              <FiCalendar className="mr-2" />
              Nouveau Rendez-vous
            </Button>
          )}
        </div>

        {/* Filters */}
        <Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search by CIN */}
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Rechercher par CIN..."
                value={searchCIN}
                onChange={(e) => {
                  setSearchCIN(e.target.value);
                  setPage(1);
                }}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {/* Filter by Date */}
            <div>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => {
                  setFilterDate(e.target.value);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>

            {/* Filter by Status */}
            <div>
              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="">Tous les statuts</option>
                <option value="Programmé">Programmé</option>
                <option value="Confirmé">Confirmé</option>
                <option value="En cours">En cours</option>
                <option value="Terminé">Terminé</option>
                <option value="Annulé">Annulé</option>
                <option value="Absent">Absent</option>
              </select>
            </div>
          </div>

          {/* Clear Filters Button */}
          {(searchCIN || filterDate || filterStatus) && (
            <div className="mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchCIN("");
                  setFilterDate("");
                  setFilterStatus("");
                  setPage(1);
                }}
              >
                Réinitialiser les filtres
              </Button>
            </div>
          )}
        </Card>

        {/* Table */}
        <Card>
          {loading ? (
            <Loading />
          ) : (
            <>
              <Table
                columns={columns}
                data={appointments}
                emptyMessage="Aucun rendez-vous trouvé"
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

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={cancelModal.open}
        onClose={() => {
          setCancelModal({ open: false, appointment: null });
          setCancelReason("");
        }}
        title="Annuler le rendez-vous"
      >
        <div className="space-y-4">
          <p>
            Êtes-vous sûr de vouloir annuler le rendez-vous de{" "}
            <strong>
              {cancelModal.appointment?.patient?.firstName}{" "}
              {cancelModal.appointment?.patient?.lastName}
            </strong>
            ?
          </p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Raison de l'annulation
            </label>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
              rows="3"
              placeholder="Pourquoi ce rendez-vous est annulé?"
            />
          </div>
          <div className="flex justify-end space-x-3">
            <Button
              variant="secondary"
              onClick={() => {
                setCancelModal({ open: false, appointment: null });
                setCancelReason("");
              }}
            >
              Fermer
            </Button>
            <Button variant="danger" onClick={handleCancel}>
              Annuler le rendez-vous
            </Button>
          </div>
        </div>
      </Modal>
    </DashboardLayout>
  );
};

export default AppointmentList;
