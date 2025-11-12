// Appointment status badges
export const getAppointmentStatusBadge = (status) => {
  const badges = {
    Programmé: "badge-info",
    Confirmé: "badge-success",
    "En cours": "badge-warning",
    Terminé: "badge-success",
    Annulé: "badge-danger",
    Absent: "badge-danger",
  };
  return badges[status] || "badge-info";
};

// Get badge variant for status (used by Badge component)
export const getStatusBadgeVariant = (status) => {
  const variants = {
    Programmé: "info",
    Confirmé: "success",
    "En attente": "warning",
    "En cours": "warning",
    Terminé: "success",
    Annulé: "danger",
    Absent: "danger",
    Payé: "success",
    Remboursé: "info",
  };
  return variants[status] || "info";
};

// Payment status badges
export const getPaymentStatusBadge = (status) => {
  const badges = {
    Payé: "badge-success",
    "En attente": "badge-warning",
    Annulé: "badge-danger",
    Remboursé: "badge-info",
  };
  return badges[status] || "badge-info";
};

// User role colors
export const getRoleColor = (role) => {
  const colors = {
    Admin: "text-purple-600 bg-purple-100",
    Médecin: "text-blue-600 bg-blue-100",
    Secrétaire: "text-green-600 bg-green-100",
  };
  return colors[role] || "text-gray-600 bg-gray-100";
};

// Gender options
export const GENDER_OPTIONS = [
  { value: "Homme", label: "Homme" },
  { value: "Femme", label: "Femme" },
  { value: "Autre", label: "Autre" },
];

// Role options
export const ROLE_OPTIONS = [
  { value: "Admin", label: "Admin" },
  { value: "Médecin", label: "Médecin" },
  { value: "Secrétaire", label: "Secrétaire" },
];

// Blood group options
export const BLOOD_GROUP_OPTIONS = [
  { value: "A+", label: "A+" },
  { value: "A-", label: "A-" },
  { value: "B+", label: "B+" },
  { value: "B-", label: "B-" },
  { value: "AB+", label: "AB+" },
  { value: "AB-", label: "AB-" },
  { value: "O+", label: "O+" },
  { value: "O-", label: "O-" },
];

// Payment method options
export const PAYMENT_METHOD_OPTIONS = [
  { value: "Espèces", label: "Espèces" },
  { value: "Carte bancaire", label: "Carte bancaire" },
  { value: "Chèque", label: "Chèque" },
  { value: "Virement", label: "Virement" },
  { value: "Autre", label: "Autre" },
];

// Appointment type options
export const APPOINTMENT_TYPE_OPTIONS = [
  { value: "Consultation", label: "Consultation" },
  { value: "Contrôle", label: "Contrôle" },
  { value: "Urgence", label: "Urgence" },
  { value: "Autre", label: "Autre" },
];

// Appointment status options
export const APPOINTMENT_STATUS_OPTIONS = [
  { value: "Programmé", label: "Programmé" },
  { value: "Confirmé", label: "Confirmé" },
  { value: "En cours", label: "En cours" },
  { value: "Terminé", label: "Terminé" },
  { value: "Annulé", label: "Annulé" },
  { value: "Absent", label: "Absent" },
];

// Days of week
export const DAYS_OF_WEEK = [
  { value: "Lundi", label: "Lundi" },
  { value: "Mardi", label: "Mardi" },
  { value: "Mercredi", label: "Mercredi" },
  { value: "Jeudi", label: "Jeudi" },
  { value: "Vendredi", label: "Vendredi" },
  { value: "Samedi", label: "Samedi" },
  { value: "Dimanche", label: "Dimanche" },
];
