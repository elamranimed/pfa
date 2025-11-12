import { useEffect, useState } from "react";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Loading from "../../components/common/Loading";
import { FiUsers, FiCalendar, FiDollarSign, FiUserCheck } from "react-icons/fi";
import { dashboardService } from "../../services";
import { formatCurrency } from "../../utils/helpers";
import toast from "react-hot-toast";

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await dashboardService.getStats();
      setStats(response.data);
    } catch (error) {
      toast.error("Erreur lors du chargement des statistiques");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading fullScreen />;

  const revenueValue = formatCurrency(stats?.overview?.monthRevenue || 0);
  const cleanRevenue = revenueValue.replace(/[^\d]/g, "");
  const revenueLength = cleanRevenue.length;
  const revenueTextSizeClass =
    revenueLength > 18 ? "text-[9px]" :
    revenueLength > 15 ? "text-[10px]" :
    revenueLength > 12 ? "text-xs" :
    revenueLength > 10 ? "text-sm" :
    revenueLength > 8 ? "text-base" : "text-lg";

  const statCards = [
    {
      title: "Total Patients",
      value: stats?.overview?.totalPatients || 0,
      icon: FiUsers,
      color: "bg-blue-500",
      change: stats?.patientsGrowth || 0,
    },
    {
      title: "Rendez-vous",
      value: stats?.overview?.todayAppointments || 0,
      icon: FiCalendar,
      color: "bg-green-500",
      change: stats?.appointmentsGrowth || 0,
    },
    {
      title: "Revenus",
      value: revenueValue,
      icon: FiDollarSign,
      color: "bg-purple-500",
      change: stats?.revenueGrowth || 0,
      textSizeClass: revenueTextSizeClass,
    },
    {
      title: "Médecins",
      value: stats?.overview?.totalDoctors || 0,
      icon: FiUserCheck,
      color: "bg-orange-500",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Tableau de bord Admin
          </h1>
          <p className="text-gray-600">Vue d'ensemble du cabinet médical</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            const textSizeClass = stat.textSizeClass || 'text-xl';

            return (
              <Card key={index}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-600 dark:text-gray-400">{stat.title}</p>
                    <p className={`${textSizeClass} font-bold text-gray-900 dark:text-white mt-1 whitespace-nowrap`}>
                      {stat.value}
                    </p>
                    {stat.change !== undefined && (
                      <p
                        className={`text-sm mt-1 ${
                          stat.change >= 0 ? "text-green-600" : "text-red-600"
                        }`}
                      >
                        {stat.change >= 0 ? "+" : ""}
                        {stat.change}% ce mois
                      </p>
                    )}
                  </div>
                  <div className={`p-3 rounded-lg ${stat.color} flex-shrink-0 min-w-[40px]`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="Rendez-vous récents">
            <div className="space-y-3">
              {stats?.recentAppointments?.map((appointment, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {appointment.patient?.firstName}{" "}
                      {appointment.patient?.lastName}
                    </p>
                    <p className="text-sm text-gray-600">
                      Dr. {appointment.doctor?.firstName}{" "}
                      {appointment.doctor?.lastName}
                    </p>
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(appointment.appointmentDate).toLocaleDateString(
                      "fr-FR"
                    )}{" "}
                    {appointment.startTime}
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Paiements récents">
            <div className="space-y-3">
              {stats?.recentPayments?.map((payment, index) => (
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
              ))}
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;