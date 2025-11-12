import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout";
import Card from "../../components/common/Card";
import Table from "../../components/common/Table";
import Button from "../../components/common/Button";
import Loading from "../../components/common/Loading";
import Badge from "../../components/common/Badge";
import { userService } from "../../services";
import { useAuth } from "../../context/AuthContext";
import { getRoleColor } from "../../utils/constants";
import { FiUserPlus, FiEdit2 } from "react-icons/fi";
import toast from "react-hot-toast";

const UserList = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userService.getUsers();
      // Filter out the current logged-in admin from the list
      const allUsers = response.data?.users || [];
      const filteredUsers = allUsers.filter(
        (u) => u._id !== currentUser?.id && u._id !== currentUser?._id
      );
      setUsers(filteredUsers);
    } catch (error) {
      toast.error("Erreur lors du chargement des utilisateurs");
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleStatus = async (userId) => {
    try {
      await userService.toggleUserStatus(userId);
      toast.success("Statut modifié avec succès");
      fetchUsers();
    } catch (error) {
      toast.error("Erreur lors de la modification");
    }
  };

  const columns = [
    {
      key: "name",
      label: "Nom Complet",
      render: (user) => `${user.firstName} ${user.lastName}`,
    },
    {
      key: "email",
      label: "Email",
      render: (user) => user.email,
    },
    {
      key: "role",
      label: "Rôle",
      render: (user) => (
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(
            user.role
          )}`}
        >
          {user.role}
        </span>
      ),
    },
    {
      key: "phone",
      label: "Téléphone",
      render: (user) => user.phone || "-",
    },
    {
      key: "isActive",
      label: "Statut",
      render: (user) => (
        <Badge variant={user.isActive ? "success" : "danger"}>
          {user.isActive ? "Actif" : "Inactif"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Actions",
      render: (user) => (
        <div className="flex space-x-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate(`/users/${user._id}/edit`)}
          >
            <FiEdit2 className="mr-1" />
            Modifier
          </Button>
          <Button
            size="sm"
            variant={user.isActive ? "danger" : "secondary"}
            onClick={() => handleToggleStatus(user._id)}
          >
            {user.isActive ? "Désactiver" : "Activer"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Utilisateurs</h1>
            <p className="text-gray-600">
              Gérer tous les utilisateurs du système
            </p>
          </div>
          <Button onClick={() => navigate("/users/new")}>
            <FiUserPlus className="mr-2" />
            Nouvel Utilisateur
          </Button>
        </div>

        <Card>
          {loading ? (
            <Loading />
          ) : (
            <Table
              columns={columns}
              data={users}
              emptyMessage="Aucun utilisateur trouvé"
            />
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default UserList;
