import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Loading from "../../components/common/Loading";
import Badge from "../../components/common/Badge";
import { FiCalendar, FiUsers, FiFileText } from "react-icons/fi";
import { dashboardService, appointmentService } from "../../services";
import { formatDateTime } from "../../utils/helpers";
import { getStatusBadgeVariant } from "../../utils/constants";
import toast from "react-hot-toast";

const DoctorDashboard = () => {
  const [stats, setStats] = useState(null);
  const [todayAppointments, setTodayAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsData, appointmentsData] = await Promise.all([
        dashboardService.getStats(),
        appointmentService.getTodayAppointments(),
      ]);
      console.log("Stats Data:", statsData);
      console.log("Appointments Data:", appointmentsData);
      setStats(statsData.data);
      setTodayAppointments(appointmentsData.data?.appointments || []);
    } catch (error) {
      toast.error("Erreur lors du chargement des données");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading fullScreen />;

  const statCards = [
    {
      title: "Rendez-vous aujourd'hui",
      value: todayAppointments?.length || 0,
      icon: FiCalendar,
      color: "bg-blue-500",
    },
    {
      title: "Mes Patients",
      value: stats?.doctorStats?.totalPatients || 0,
      icon: FiUsers,
      color: "bg-green-500",
    },
    {
      title: "Consultations ce mois",
      value: stats?.doctorStats?.monthConsultations || 0,
      icon: FiFileText,
      color: "bg-purple-500",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Tableau de bord Médecin
          </h1>
          <p className="text-gray-600">
            Gérez vos rendez-vous et consultations
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            const valueLength = String(stat.value).length;
            // Ajuster la taille de police selon la longueur pour que tout reste visible
            const textSizeClass = valueLength > 18 ? 'text-sm' : valueLength > 15 ? 'text-base' : valueLength > 12 ? 'text-lg' : valueLength > 10 ? 'text-xl' : 'text-2xl';
            
            return (
              <Card key={index}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                    <p className={`${textSizeClass} font-bold text-gray-900 dark:text-white mt-1 whitespace-nowrap`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.color} flex-shrink-0`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Today's Appointments */}
        <Card title="Rendez-vous d'aujourd'hui">
          <div className="space-y-3">
            {todayAppointments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Aucun rendez-vous aujourd'hui
              </p>
            ) : (
              todayAppointments.map((appointment) => (
                <div
                  key={appointment._id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">
                      {appointment.patient?.firstName}{" "}
                      {appointment.patient?.lastName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {appointment.reason}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      {new Date(appointment.appointmentDate).toLocaleDateString(
                        "fr-FR"
                      )}{" "}
                      à {appointment.startTime}
                    </p>
                  </div>
                  <Badge variant={getStatusBadgeVariant(appointment.status)}>
                    {appointment.status}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        {/* Recent Consultations */}
        <Card title="Consultations récentes">
          <div className="space-y-3">
            {stats?.recentConsultations?.map((consultation, index) => (
              <div
                key={index}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <p className="font-medium text-gray-900">
                    {consultation.patient?.firstName}{" "}
                    {consultation.patient?.lastName}
                  </p>
                  <p className="text-sm text-gray-600">
                    {consultation.diagnosis || "Diagnostic en attente"}
                  </p>
                </div>
                <span className="text-sm text-gray-500">
                  {formatDateTime(consultation.consultationDate)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default DoctorDashboard;
