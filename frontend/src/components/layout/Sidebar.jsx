import { Link, useLocation } from "react-router-dom";
import {
  FiHome,
  FiUsers,
  FiCalendar,
  FiFileText,
  FiDollarSign,
  FiSettings,
  FiUser,
} from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  const { user, isAdmin, isDoctor, isSecretary } = useAuth();

  const navigation = [
    {
      name: "Tableau de bord",
      href: "/dashboard",
      icon: FiHome,
      roles: ["Admin", "Médecin", "Secrétaire"],
    },
    {
      name: "Patients",
      href: "/patients",
      icon: FiUsers,
      roles: ["Admin", "Médecin", "Secrétaire"],
    },
    {
      name: "Rendez-vous",
      href: "/appointments",
      icon: FiCalendar,
      roles: ["Admin", "Médecin", "Secrétaire"],
    },
    {
      name: "Consultations",
      href: "/consultations",
      icon: FiFileText,
      roles: ["Admin", "Médecin"],
    },
    {
      name: "Paiements",
      href: "/payments",
      icon: FiDollarSign,
      roles: ["Admin", "Secrétaire"],
    },
    { name: "Utilisateurs", href: "/users", icon: FiUser, roles: ["Admin"] },
    {
      name: "Paramètres",
      href: "/settings",
      icon: FiSettings,
      roles: ["Admin"],
    },
  ];

  const filteredNavigation = navigation.filter((item) =>
    item.roles.includes(user?.role)
  );

  const isActive = (path) => location.pathname.startsWith(path);

  return (
    <div
      className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 shadow-lg transform transition-transform duration-300 lg:translate-x-0 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex flex-col h-full">
        {/* Logo */}
        <div className="flex items-center justify-center h-16 px-4 border-b dark:border-gray-700">
          <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400">
            Cabinet Médical
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          <div className="px-3 space-y-1">
            {filteredNavigation.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
                    active
                      ? "bg-primary-50 dark:bg-primary-900 text-primary-600 dark:text-primary-400"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  <Icon
                    className={`mr-3 h-5 w-5 ${
                      active ? "text-primary-600 dark:text-primary-400" : "text-gray-400 dark:text-gray-500"
                    }`}
                  />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </nav>

        {/* User Info */}
        <div className="p-4 border-t dark:border-gray-700">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-10 w-10 rounded-full bg-primary-600 flex items-center justify-center text-white font-semibold">
                {user?.firstName?.[0]}
                {user?.lastName?.[0]}
              </div>
            </div>
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {user?.firstName} {user?.lastName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user?.role}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
