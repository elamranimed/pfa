import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Loading from "../../components/common/Loading";
import Badge from "../../components/common/Badge";
import { FiCalendar, FiDollarSign, FiClock } from "react-icons/fi";
import { dashboardService, appointmentService } from "../../services";
import { formatDateTime, formatCurrency } from "../../utils/helpers";
import { getStatusBadgeVariant } from "../../utils/constants";
import toast from "react-hot-toast";

const SecretaryDashboard = () => {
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
      console.log("Secretary Stats Data:", statsData);
      console.log("Secretary Appointments Data:", appointmentsData);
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
      value: stats?.overview?.todayAppointments || 0,
      icon: FiCalendar,
      color: "bg-blue-500",
    },
    {
      title: "En attente",
      value: stats?.overview?.pendingAppointments || 0,
      icon: FiClock,
      color: "bg-yellow-500",
    },
    {
      title: "Revenus du jour",
      value: formatCurrency(stats?.overview?.todayRevenue || 0),
      icon: FiDollarSign,
      color: "bg-green-500",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Tableau de bord Secrétaire
          </h1>
          <p className="text-gray-600">Gérez les rendez-vous et paiements</p>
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
                      Dr. {appointment.doctor?.firstName}{" "}
                      {appointment.doctor?.lastName}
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

        {/* Recent Payments */}
        <Card title="Paiements récents">
          <div className="space-y-3">
            {stats?.recentPayments?.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                Aucun paiement récent
              </p>
            ) : (
              stats?.recentPayments?.map((payment, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {payment.patient?.firstName} {payment.patient?.lastName}
                    </p>
                    <p className="text-sm text-gray-600">
                      {payment.paymentMethod}
                    </p>
                  </div>
                  <span className="font-semibold text-green-600">
                    {formatCurrency(payment.amount)}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default SecretaryDashboard;
