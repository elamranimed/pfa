# Frontend - Guide Complet du Cabinet Médical

## 📋 Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Configuration](#configuration)
4. [Structure du Projet](#structure-du-projet)
5. [Composants Principaux](#composants-principaux)
6. [Gestion d'État](#gestion-détat)
7. [Routing & Navigation](#routing--navigation)
8. [Intégration API](#intégration-api)
9. [Scénario d'Utilisation](#scénario-dutilisation)

---

## Vue d'ensemble

**Interface Utilisateur du Cabinet Médical** - Application React moderne avec système de rôles et interface intuitive.

### Technologies

- **Framework:** React 19.1.1
- **Build Tool:** Vite 7.2.2
- **Routing:** React Router DOM v7.1.1
- **Formulaires:** React Hook Form v7.54.2
- **HTTP Client:** Axios v1.7.9
- **UI/UX:** Lucide React (icons), React Toastify (notifications)
- **PDF:** html2pdf.js, react-to-print

### Fonctionnalités Clés

- ✅ Interface adaptée par rôle (Admin, Médecin, Secrétaire)
- ✅ Dashboard avec statistiques temps réel
- ✅ Gestion complète des patients
- ✅ Calendrier de rendez-vous avec recherche et filtres
- ✅ Système de consultations médicales
- ✅ Gestion des paiements avec génération de factures PDF
- ✅ Paramètres du cabinet (Admin)
- ✅ Gestion des utilisateurs (Admin)

---

## Architecture

### Technologies Principales

**Vite.js**

- Build tool ultra-rapide avec HMR (Hot Module Replacement)
- Configuration optimisée pour React
- Dev server sur port 3000

**React Hook Form**

- Validation de formulaires performante
- Moins de re-renders que les solutions classiques
- Validation intégrée avec schemas

**Axios**

- Client HTTP avec intercepteurs
- Auto-extraction des données via `response.data`
- Gestion centralisée des tokens JWT

**React Router v7**

- Routing déclaratif
- Protection de routes par rôle
- Navigation programmable

---

## Configuration

### Installation

```bash
# Installer les dépendances
npm install

# Lancer en développement
npm run dev

# Build pour production
npm run build

# Prévisualiser le build
npm run preview
```

### Variables d'Environnement

Créer `.env` à la racine du frontend:

```env
VITE_API_URL=http://localhost:5000/api
```

### Configuration Axios (src/services/api.js)

```javascript
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { "Content-Type": "application/json" },
});

// Intercepteur pour ajouter le token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Intercepteur pour extraire data automatiquement
api.interceptors.response.use((response) => response.data);
```

---

## Structure du Projet

```
frontend/
├── public/                 # Assets statiques
├── src/
│   ├── assets/            # Images, fonts
│   ├── components/        # Composants réutilisables
│   │   ├── auth/
│   │   │   ├── AdminRoute.jsx      # Protection routes admin
│   │   │   └── ProtectedRoute.jsx  # Protection routes auth
│   │   ├── common/
│   │   │   ├── Sidebar.jsx         # Menu latéral
│   │   │   ├── Header.jsx          # En-tête
│   │   │   ├── StatCard.jsx        # Carte statistique
│   │   │   ├── SearchBar.jsx       # Barre de recherche
│   │   │   └── Pagination.jsx      # Pagination
│   │   ├── forms/
│   │   │   ├── PatientForm.jsx
│   │   │   ├── AppointmentForm.jsx
│   │   │   ├── ConsultationForm.jsx
│   │   │   └── PaymentForm.jsx
│   │   └── invoice/
│   │       └── Invoice.jsx         # Facture PDF
│   ├── context/
│   │   └── AuthContext.jsx         # Context d'authentification
│   ├── pages/               # Pages principales
│   │   ├── Login.jsx
│   │   ├── Dashboard.jsx
│   │   ├── patients/
│   │   │   ├── PatientList.jsx
│   │   │   ├── PatientDetails.jsx
│   │   │   ├── AddPatient.jsx
│   │   │   └── EditPatient.jsx
│   │   ├── appointments/
│   │   │   ├── AppointmentList.jsx
│   │   │   ├── AppointmentDetails.jsx
│   │   │   └── AddAppointment.jsx
│   │   ├── consultations/
│   │   ├── payments/
│   │   ├── users/           # Admin uniquement
│   │   └── settings/        # Admin uniquement
│   ├── services/            # API services
│   │   ├── api.js           # Config Axios
│   │   ├── authService.js
│   │   ├── patientService.js
│   │   ├── appointmentService.js
│   │   ├── consultationService.js
│   │   ├── paymentService.js
│   │   ├── userService.js
│   │   ├── dashboardService.js
│   │   └── settingsService.js
│   ├── utils/              # Fonctions utilitaires
│   │   ├── formatters.js   # Formatage dates, montants
│   │   └── validators.js   # Validations custom
│   ├── App.jsx             # Composant racine + routes
│   ├── main.jsx            # Point d'entrée
│   └── index.css           # Styles globaux
├── .env                    # Variables d'environnement
├── vite.config.js          # Config Vite
└── package.json
```

---

## Composants Principaux

### 1. Sidebar (Menu de Navigation)

**Fichier:** `src/components/common/Sidebar.jsx`

**Fonctionnalités:**

- Navigation adaptée par rôle
- Indicateur de page active
- Icônes Lucide React
- Bouton déconnexion

**Structure du Menu par Rôle:**

| Section         | Admin | Médecin      | Secrétaire |
| --------------- | ----- | ------------ | ---------- |
| Tableau de bord | ✅    | ✅           | ✅         |
| Patients        | ✅    | ✅ (lecture) | ✅         |
| Rendez-vous     | ✅    | ✅ (ses RDV) | ✅         |
| Consultations   | ✅    | ✅           | ❌         |
| Paiements       | ✅    | ❌           | ✅         |
| Utilisateurs    | ✅    | ❌           | ❌         |
| Paramètres      | ✅    | ❌           | ❌         |

**Code Exemple:**

```jsx
{
  user.role === "Admin" && (
    <>
      <NavLink to="/users">
        <Users size={20} />
        Utilisateurs
      </NavLink>
      <NavLink to="/settings">
        <Settings size={20} />
        Paramètres
      </NavLink>
    </>
  );
}
```

### 2. Dashboard

**Fichier:** `src/pages/Dashboard.jsx`

**Cartes Statistiques (Admin/Secrétaire):**

- Total Patients
- Rendez-vous Aujourd'hui
- Rendez-vous En Attente (Programmé + Confirmé futurs)
- Chiffre d'Affaires du Mois

**Cartes Statistiques (Médecin):**

- Mes Rendez-vous Aujourd'hui
- Total Patients
- Mes Consultations du Mois

**Tableaux:**

- Derniers Rendez-vous (5 récents)
- Derniers Paiements (5 récents, Admin/Secrétaire uniquement)

**État:**

```jsx
const [stats, setStats] = useState({
  overview: {},
  recentAppointments: [],
  recentPayments: [],
});
```

### 3. AppointmentList (Liste Rendez-vous)

**Fichier:** `src/pages/appointments/AppointmentList.jsx`

**Filtres Disponibles:**

1. **Recherche par CIN:** Input de recherche en temps réel
2. **Filtrage par Date:** Date picker
3. **Filtrage par Statut:** Dropdown avec options
   - Programmé
   - Confirmé
   - En cours
   - Terminé
   - Annulé
   - Absent

**Layout des Filtres:**

```jsx
<div className="filters-grid">
  {/* 3 colonnes: CIN | Date | Statut */}
  <input
    value={searchCIN}
    onChange={(e) => setSearchCIN(e.target.value)}
    placeholder="Rechercher par CIN..."
  />
  <input
    type="date"
    value={filterDate}
    onChange={(e) => setFilterDate(e.target.value)}
  />
  <select
    value={filterStatus}
    onChange={(e) => setFilterStatus(e.target.value)}
  >
    <option value="">Tous les statuts</option>
    <option value="Programmé">Programmé</option>
    {/* ... */}
  </select>
</div>
```

**Colonnes Tableau:**

- Patient (Nom, CIN, Téléphone)
- Date & Heure
- Type
- Statut (badge coloré)
- Actions (Voir, Modifier, Supprimer)

### 4. Invoice (Facture PDF)

**Fichier:** `src/components/invoice/Invoice.jsx`

**Technologies:**

- **react-to-print:** Pour impression
- **html2pdf.js:** Pour téléchargement direct PDF

**Données Affichées:**

- En-tête: Logo + Informations cabinet (depuis API Settings)
- Numéro facture
- Date facture
- Informations patient
- Détails paiement
- Montant total

**Fonctions Principales:**

```jsx
// Impression
const handlePrint = useReactToPrint({
  contentRef: invoiceRef,
  documentTitle: `Facture ${invoiceNumber}`,
});

// Téléchargement PDF
const handleDownload = () => {
  const element = invoiceRef.current;
  const opt = {
    margin: 10,
    filename: `Facture_${invoiceNumber}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  };
  html2pdf().set(opt).from(element).save();
};
```

**Informations Cabinet (Dynamiques):**

```jsx
useEffect(() => {
  settingsService.getSettings().then((data) => setCabinetInfo(data.settings));
}, []);
```

### 5. SettingsPage (Paramètres Admin)

**Fichier:** `src/pages/settings/SettingsPage.jsx`

**Champs Modifiables:**

- Nom du cabinet
- Adresse
- Ville
- Pays
- Téléphone
- Email
- Site web

**Validation React Hook Form:**

```jsx
const {
  register,
  handleSubmit,
  formState: { errors },
} = useForm();

<input
  {...register("cabinetName", { required: "Nom requis" })}
  placeholder="Nom du cabinet"
/>;
{
  errors.cabinetName && <span>{errors.cabinetName.message}</span>;
}
```

### 6. Protection de Routes

**AdminRoute.jsx:**

```jsx
const AdminRoute = ({ children }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" />;
  if (user.role !== "Admin") return <Navigate to="/dashboard" />;

  return children;
};
```

**Utilisation dans App.jsx:**

```jsx
<Route path="/users" element={
  <AdminRoute><UserList /></AdminRoute>
} />
<Route path="/settings" element={
  <AdminRoute><SettingsPage /></AdminRoute>
} />
```

---

## Gestion d'État

### AuthContext

**Fichier:** `src/context/AuthContext.jsx`

**État Global:**

```jsx
const [user, setUser] = useState(null);
const [loading, setLoading] = useState(true);
```

**Fonctions Principales:**

**1. Login:**

```jsx
const login = async (email, password) => {
  const data = await authService.login(email, password);

  // Sauvegarder token et user
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));

  setUser(data.user);
  navigate("/dashboard");
};
```

**2. Logout (Sans Erreurs):**

```jsx
const logout = async () => {
  // 1. Nettoyer état immédiatement
  setUser(null);
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  // 2. Appel API (non-bloquant)
  authService.logout().catch(() => {});

  // 3. Redirection forcée (nettoie tous les états composants)
  window.location.href = "/login";
};
```

**3. Helpers de Rôle:**

```jsx
const isAdmin = user?.role === "Admin";
const isDoctor = user?.role === "Médecin";
const isSecretary = user?.role === "Secrétaire";
```

**Utilisation:**

```jsx
const { user, isAdmin, login, logout } = useAuth();

{
  isAdmin && <button>Accès Admin</button>;
}
```

---

## Routing & Navigation

### Configuration des Routes (App.jsx)

```jsx
<Routes>
  {/* Public */}
  <Route path="/login" element={<Login />} />

  {/* Protected (tous utilisateurs authentifiés) */}
  <Route
    path="/"
    element={
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    }
  >
    <Route index element={<Navigate to="/dashboard" />} />
    <Route path="dashboard" element={<Dashboard />} />
    <Route path="patients/*" element={<PatientRoutes />} />
    <Route path="appointments/*" element={<AppointmentRoutes />} />
    <Route path="consultations/*" element={<ConsultationRoutes />} />
    <Route path="payments/*" element={<PaymentRoutes />} />

    {/* Admin uniquement */}
    <Route
      path="users/*"
      element={
        <AdminRoute>
          <UserRoutes />
        </AdminRoute>
      }
    />
    <Route
      path="settings"
      element={
        <AdminRoute>
          <SettingsPage />
        </AdminRoute>
      }
    />
  </Route>
</Routes>
```

### Navigation Programmatique

```jsx
import { useNavigate } from "react-router-dom";

const navigate = useNavigate();

// Après création patient
navigate(`/patients/${newPatient._id}`);

// Retour arrière
navigate(-1);

// Redirection avec remplacement
navigate("/dashboard", { replace: true });
```

---

## Intégration API

### Pattern d'Appel API

**Structure Service (exemple: patientService.js):**

```jsx
import api from "./api";

export const patientService = {
  getAll: (params) => api.get("/patients", { params }),
  getById: (id) => api.get(`/patients/${id}`),
  create: (data) => api.post("/patients", data),
  update: (id, data) => api.put(`/patients/${id}`, data),
  delete: (id) => api.delete(`/patients/${id}`),
};
```

**Utilisation dans Composant:**

```jsx
const [patients, setPatients] = useState([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
  const fetchPatients = async () => {
    try {
      setLoading(true);
      const data = await patientService.getAll();

      // Axios interceptor retourne response.data
      // Structure backend: { success: true, data: { patients: [...] } }
      setPatients(data.data.patients);
    } catch (error) {
      toast.error(error.response?.data?.message || "Erreur");
    } finally {
      setLoading(false);
    }
  };

  fetchPatients();
}, []);
```

### Gestion des Réponses

**Backend Response:**

```json
{
  "success": true,
  "data": {
    "patients": [...]
  }
}
```

**Axios Interceptor:**

```javascript
api.interceptors.response.use((response) => response.data);
```

**Frontend Reçoit:**

```javascript
{
  "success": true,
  "data": {
    "patients": [...]
  }
}
```

**Accès aux Données:**

```jsx
// Option 1: Accès direct
setPatients(data.data.patients);

// Option 2: Destructuration
const {
  data: { patients },
} = await patientService.getAll();
setPatients(patients);
```

---

## Scénario d'Utilisation

### 📖 Parcours Utilisateur Complet

#### **1. Connexion (8:50 AM)**

**Acteur:** Secrétaire (Amina)

**Écran:** Login.jsx

```
Email: secretaire1@cabinet.com
Password: password123
```

**Flow:**

1. Saisie identifiants
2. Click bouton "Se connecter"
3. `authService.login()` → POST /api/auth/login
4. Token stocké dans localStorage
5. User stocké dans AuthContext
6. Redirection automatique → /dashboard

**Code:**

```jsx
const handleSubmit = async (data) => {
  try {
    await login(data.email, data.password);
    // Redirection automatique dans login()
  } catch (error) {
    toast.error("Identifiants incorrects");
  }
};
```

#### **2. Dashboard - Vue d'Ensemble (8:51 AM)**

**Écran:** Dashboard.jsx

**Affichage Secrétaire:**

- 📊 **Total Patients:** 9
- 📅 **Rendez-vous Aujourd'hui:** 5
- ⏳ **En Attente:** 3
- 💰 **CA du Mois:** 12 300 MAD

**Tableaux:**

- Derniers Rendez-vous (5)
- Derniers Paiements (5)

**API Calls:**

```jsx
useEffect(() => {
  dashboardService.getStats().then((data) => {
    setStats(data.data);
  });
}, []);
```

#### **3. Patient Arrive - Recherche (9:00 AM)**

**Écran:** PatientList.jsx

**Actions:**

1. Amina tape dans la barre de recherche: "Zahra"
2. `patientService.getAll({ search: 'Zahra' })`
3. Liste filtrée affichée en temps réel

**Si Patient Trouvé:**

```jsx
// Click sur "Voir" → PatientDetails.jsx
<button onClick={() => navigate(`/patients/${patient._id}`)}>
  <Eye size={16} />
</button>
```

**Écran Details:**

- Informations personnelles
- Historique médical
- Liste des rendez-vous passés
- Liste des consultations
- Onglets navigables

**Si Nouveau Patient:**

```jsx
// Click "Nouveau Patient"
<button onClick={() => navigate("/patients/new")}>+ Nouveau Patient</button>
```

**Écran:** AddPatient.jsx (PatientForm)

**Formulaire React Hook Form:**

```jsx
<form onSubmit={handleSubmit(onSubmit)}>
  <input {...register("firstName", { required: true })} />
  <input
    {...register("cin", { required: true, pattern: /^[A-Z]{1,2}[0-9]+$/ })}
  />
  <input {...register("phone", { required: true })} />
  <select {...register("gender", { required: true })}>
    <option value="Homme">Homme</option>
    <option value="Femme">Femme</option>
  </select>
  {/* ... */}
  <button type="submit">Créer Patient</button>
</form>
```

**Soumission:**

```jsx
const onSubmit = async (data) => {
  try {
    const response = await patientService.create(data);
    toast.success("Patient créé!");
    navigate(`/patients/${response.data.patient._id}`);
  } catch (error) {
    toast.error(error.response?.data?.message);
  }
};
```

#### **4. Créer Rendez-vous (9:05 AM)**

**Navigation:** Sidebar → Rendez-vous → "+ Nouveau Rendez-vous"

**Écran:** AddAppointment.jsx (AppointmentForm)

**Formulaire:**

```jsx
<select {...register('patient', { required: true })}>
  {/* Liste des patients chargée depuis API */}
  {patients.map(p => (
    <option key={p._id} value={p._id}>
      {p.firstName} {p.lastName} ({p.cin})
    </option>
  ))}
</select>

<select {...register('doctor', { required: true })}>
  {doctors.map(d => (
    <option key={d._id} value={d._id}>
      Dr. {d.firstName} {d.lastName} - {d.specialization}
    </option>
  ))}
</select>

<input type="date" {...register('appointmentDate', { required: true })} />
<input type="time" {...register('startTime', { required: true })} />
<input type="time" {...register('endTime', { required: true })} />

<select {...register('type')}>
  <option value="Consultation">Consultation</option>
  <option value="Suivi">Suivi</option>
  <option value="Urgence">Urgence</option>
</select>

<select {...register('status')}>
  <option value="Programmé">Programmé</option>
  <option value="Confirmé">Confirmé</option>
</select>
```

**Soumission:**

```jsx
const onSubmit = async (data) => {
  const response = await appointmentService.create(data);
  toast.success("Rendez-vous créé!");
  navigate("/appointments");
};
```

#### **5. Médecin - Consultation (9:30 AM)**

**Acteur:** Dr. Alami (Médecin)

**Connexion:**

```
Email: dr.alami@cabinet.com
Password: password123
```

**Dashboard Médecin:**

- 📅 **Mes RDV Aujourd'hui:** 3
- 👥 **Total Patients:** 25
- 📋 **Consultations du Mois:** 45

**Liste RDV du Jour:**

```jsx
{
  recentAppointments.map((apt) => (
    <tr key={apt._id}>
      <td>{apt.startTime}</td>
      <td>
        {apt.patient.firstName} {apt.patient.lastName}
      </td>
      <td>{apt.reason}</td>
      <td>
        <button
          onClick={() => navigate(`/consultations/new?appointment=${apt._id}`)}
        >
          Commencer
        </button>
      </td>
    </tr>
  ));
}
```

**Écran:** AddConsultation.jsx (ConsultationForm)

**Champs Pré-remplis:**

```jsx
useEffect(() => {
  const appointmentId = new URLSearchParams(location.search).get("appointment");
  if (appointmentId) {
    appointmentService.getById(appointmentId).then((data) => {
      setValue("patient", data.data.appointment.patient._id);
      setValue("appointment", appointmentId);
      setValue("reason", data.data.appointment.reason);
    });
  }
}, []);
```

**Formulaire Consultation:**

```jsx
<textarea {...register('symptoms')}
  placeholder="Symptômes observés" />

<textarea {...register('diagnosis', { required: true })}
  placeholder="Diagnostic" />

<textarea {...register('treatment')}
  placeholder="Traitement prescrit" />

{/* Liste dynamique de prescriptions */}
<div>
  {prescriptions.map((_, index) => (
    <input
      key={index}
      {...register(`prescriptions.${index}`)}
      placeholder="Médicament - Posologie"
    />
  ))}
  <button type="button" onClick={addPrescription}>
    + Ajouter médicament
  </button>
</div>

<input type="date" {...register('followUpDate')}
  placeholder="Prochain RDV (optionnel)" />
```

**Soumission:**

```jsx
const onSubmit = async (data) => {
  const response = await consultationService.create(data);
  toast.success("Consultation enregistrée!");

  // Mettre à jour statut RDV
  await appointmentService.update(data.appointment, {
    status: "Terminé",
  });

  navigate("/consultations");
};
```

#### **6. Paiement & Facture (10:00 AM)**

**Acteur:** Secrétaire (Amina)

**Navigation:** Paiements → "+ Nouveau Paiement"

**Écran:** AddPayment.jsx (PaymentForm)

**Sélection Consultation:**

```jsx
<select {...register('consultation', { required: true })}>
  {consultations
    .filter(c => !c.paid) // Seulement consultations non payées
    .map(c => (
      <option key={c._id} value={c._id}>
        {c.patient.firstName} {c.patient.lastName} -
        {formatDate(c.consultationDate)} -
        Dr. {c.doctor.firstName} {c.doctor.lastName}
      </option>
    ))
  }
</select>

<input type="number" {...register('amount', { required: true, min: 0 })}
  placeholder="Montant (MAD)" />

<select {...register('paymentMethod', { required: true })}>
  <option value="Espèces">Espèces</option>
  <option value="Carte bancaire">Carte bancaire</option>
  <option value="Chèque">Chèque</option>
  <option value="Virement">Virement</option>
</select>

<input {...register('transactionId')}
  placeholder="N° Transaction (optionnel)" />
```

**Soumission:**

```jsx
const onSubmit = async (data) => {
  const response = await paymentService.create(data);

  // Backend génère automatiquement invoiceNumber
  const invoiceNumber = response.data.payment.invoiceNumber;

  toast.success(`Paiement enregistré! Facture: ${invoiceNumber}`);

  // Redirection vers page facture
  navigate(`/payments/${response.data.payment._id}/invoice`);
};
```

#### **7. Génération Facture PDF (10:01 AM)**

**Écran:** Invoice.jsx

**Chargement Données:**

```jsx
useEffect(() => {
  // 1. Charger infos paiement
  paymentService.getById(paymentId).then((data) => {
    setPayment(data.data.payment);
  });

  // 2. Charger infos cabinet
  settingsService.getSettings().then((data) => {
    setCabinetInfo(data.settings);
  });
}, [paymentId]);
```

**Affichage Facture:**

```jsx
<div ref={invoiceRef} className="invoice">
  {/* En-tête Cabinet */}
  <div className="invoice-header">
    <h1>{cabinetInfo.cabinetName}</h1>
    <p>
      {cabinetInfo.address}, {cabinetInfo.city}
    </p>
    <p>Tél: {cabinetInfo.phone}</p>
    <p>Email: {cabinetInfo.email}</p>
  </div>

  {/* Infos Facture */}
  <div className="invoice-details">
    <p>
      <strong>N° Facture:</strong> {payment.invoiceNumber}
    </p>
    <p>
      <strong>Date:</strong> {formatDate(payment.paymentDate)}
    </p>
  </div>

  {/* Infos Patient */}
  <div className="patient-info">
    <h3>Facturé à:</h3>
    <p>
      {payment.patient.firstName} {payment.patient.lastName}
    </p>
    <p>CIN: {payment.patient.cin}</p>
    <p>Tél: {payment.patient.phone}</p>
  </div>

  {/* Détails Paiement */}
  <table>
    <tr>
      <td>Consultation médicale</td>
      <td>{payment.amount} MAD</td>
    </tr>
    <tr className="total">
      <td>
        <strong>Total</strong>
      </td>
      <td>
        <strong>{payment.amount} MAD</strong>
      </td>
    </tr>
  </table>

  {/* Footer */}
  <div className="invoice-footer">
    <p>Merci de votre confiance</p>
    <p>Payé par: {payment.paymentMethod}</p>
  </div>
</div>
```

**Actions Disponibles:**

```jsx
<div className="actions">
  <button onClick={handlePrint}>
    <Printer size={20} />
    Imprimer
  </button>

  <button onClick={handleDownload}>
    <Download size={20} />
    Télécharger PDF
  </button>
</div>
```

**Impression:**

```jsx
const handlePrint = useReactToPrint({
  contentRef: invoiceRef,
  documentTitle: `Facture ${payment.invoiceNumber}`,
});
// Ouvre dialogue d'impression navigateur
```

**Téléchargement Direct:**

```jsx
const handleDownload = () => {
  const element = invoiceRef.current;
  const opt = {
    margin: 10,
    filename: `Facture_${payment.invoiceNumber}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  };

  html2pdf().set(opt).from(element).save();
  // Télécharge directement sans dialogue
};
```

#### **8. Recherche & Filtrage Rendez-vous (11:00 AM)**

**Écran:** AppointmentList.jsx

**Cas 1: Recherche par CIN**

```jsx
// Amina cherche RDV d'un patient par CIN
<input
  value={searchCIN}
  onChange={(e) => setSearchCIN(e.target.value)}
  placeholder="Rechercher par CIN..."
/>;

// API call avec debounce
useEffect(() => {
  const timer = setTimeout(() => {
    fetchAppointments({ cin: searchCIN });
  }, 500);
  return () => clearTimeout(timer);
}, [searchCIN]);
```

**Cas 2: Filtrage par Date**

```jsx
<input
  type="date"
  value={filterDate}
  onChange={(e) => setFilterDate(e.target.value)}
/>;

// Fetch avec filtre date
fetchAppointments({ date: filterDate });
```

**Cas 3: Filtrage par Statut**

```jsx
<select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
  <option value="">Tous les statuts</option>
  <option value="Programmé">Programmé</option>
  <option value="Confirmé">Confirmé</option>
  <option value="Terminé">Terminé</option>
  {/* Pas "En attente" - c'est une métrique, pas un statut */}
</select>
```

**Bouton Reset:**

```jsx
{
  (searchCIN || filterDate || filterStatus) && (
    <button onClick={handleClearFilters}>Effacer les filtres</button>
  );
}
```

#### **9. Admin - Gestion Utilisateurs (2:00 PM)**

**Acteur:** Admin

**Navigation:** Sidebar → Utilisateurs (visible seulement pour Admin)

**Protection Route:**

```jsx
// App.jsx
<Route
  path="/users"
  element={
    <AdminRoute>
      <UserList />
    </AdminRoute>
  }
/>;

// AdminRoute.jsx vérifie:
if (user.role !== "Admin") return <Navigate to="/dashboard" />;
```

**Écran:** UserList.jsx

**Actions Disponibles:**

- Voir liste complète utilisateurs
- Créer nouvel utilisateur
- Modifier utilisateur
- Activer/Désactiver utilisateur
- Supprimer utilisateur (avec confirmation)

#### **10. Admin - Paramètres Cabinet (2:15 PM)**

**Navigation:** Sidebar → Paramètres

**Écran:** SettingsPage.jsx

**Modification Infos:**

```jsx
<form onSubmit={handleSubmit(onSubmit)}>
  <input
    {...register("cabinetName", { required: true })}
    defaultValue={settings.cabinetName}
  />

  <input {...register("address")} defaultValue={settings.address} />

  <input {...register("phone")} defaultValue={settings.phone} />

  <input
    {...register("email", {
      pattern: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
    })}
    defaultValue={settings.email}
  />

  <button type="submit">Enregistrer</button>
</form>
```

**Soumission:**

```jsx
const onSubmit = async (data) => {
  await settingsService.updateSettings(data);
  toast.success("Paramètres mis à jour!");

  // Les factures futures utiliseront ces nouvelles infos
};
```

#### **11. Déconnexion (6:00 PM)**

**Sidebar:** Click "Déconnexion"

**Flow:**

```jsx
const logout = async () => {
  // 1. Nettoyer état AuthContext immédiatement
  setUser(null);

  // 2. Supprimer localStorage
  localStorage.removeItem("token");
  localStorage.removeItem("user");

  // 3. API call (non-bloquant)
  authService.logout().catch(() => {});

  // 4. Redirection forcée pour nettoyer tous les composants
  window.location.href = "/login";
};
```

**Résultat:**

- Aucune erreur console
- Nettoyage complet de l'état
- Redirection instantanée vers login

---

## Fonctionnalités Avancées

### 1. Notifications Toast

```jsx
import { toast } from "react-toastify";

// Succès
toast.success("Opération réussie!");

// Erreur
toast.error("Une erreur est survenue");

// Info
toast.info("Information");

// Warning
toast.warning("Attention!");

// Avec options
toast.success("Sauvegardé!", {
  position: "top-right",
  autoClose: 3000,
  hideProgressBar: false,
});
```

### 2. Formatage des Données

**Fichier:** `src/utils/formatters.js`

```jsx
// Date
export const formatDate = (date) => {
  return new Date(date).toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

// Montant
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("fr-MA", {
    style: "currency",
    currency: "MAD",
  }).format(amount);
};

// Téléphone
export const formatPhone = (phone) => {
  return phone.replace(/(\d{4})(\d{2})(\d{2})(\d{2})/, "$1 $2 $3 $4");
};
```

### 3. Badges de Statut

```jsx
const getStatusBadgeClass = (status) => {
  const classes = {
    Programmé: "badge-warning",
    Confirmé: "badge-info",
    "En cours": "badge-primary",
    Terminé: "badge-success",
    Annulé: "badge-danger",
    Absent: "badge-secondary",
  };
  return classes[status] || "badge-default";
};

// Usage
<span className={`badge ${getStatusBadgeClass(appointment.status)}`}>
  {appointment.status}
</span>;
```

### 4. Loading States

```jsx
const [loading, setLoading] = useState(true);

{
  loading ? (
    <div className="loading-spinner">
      <div className="spinner"></div>
      <p>Chargement...</p>
    </div>
  ) : (
    <div className="content">{/* Contenu */}</div>
  );
}
```

---

## Styles & UI

### Système de Design

**Variables CSS (index.css):**

```css
:root {
  --primary: #3b82f6;
  --secondary: #6b7280;
  --success: #10b981;
  --danger: #ef4444;
  --warning: #f59e0b;
  --info: #06b6d4;

  --bg-primary: #ffffff;
  --bg-secondary: #f3f4f6;
  --text-primary: #111827;
  --text-secondary: #6b7280;

  --border-radius: 8px;
  --box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}
```

**Classes Utilitaires:**

```css
.btn-primary {
  background: var(--primary);
}
.btn-success {
  background: var(--success);
}
.btn-danger {
  background: var(--danger);
}

.card {
  background: var(--bg-primary);
  border-radius: var(--border-radius);
  box-shadow: var(--box-shadow);
  padding: 1.5rem;
}

.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 600;
}
```

### Layout Responsive

```css
/* Sidebar */
.sidebar {
  width: 250px;
  position: fixed;
  height: 100vh;
}

/* Main Content */
.main-content {
  margin-left: 250px;
  padding: 2rem;
}

/* Mobile */
@media (max-width: 768px) {
  .sidebar {
    display: none;
  }
  .main-content {
    margin-left: 0;
  }
}
```

---

## Déploiement

### Build Production

```bash
# Build
npm run build

# Output: dist/
# Contient: index.html, assets/, etc.
```

### Variables d'Environnement Production

```env
VITE_API_URL=https://api.cabinet.ma/api
```

### Hébergement Recommandé

- **Frontend:** Vercel, Netlify, Firebase Hosting
- **Backend:** Heroku, Railway, DigitalOcean
- **Base de données:** MongoDB Atlas

---

## Dépannage

### Problème: Token Expiré

```jsx
// Axios interceptor gère automatiquement
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);
```

### Problème: Erreurs Console au Logout

✅ **Résolu** - Utiliser `window.location.href` au lieu de `navigate()`

### Problème: Facture PDF Vide

Vérifier que `invoiceRef.current` existe avant génération:

```jsx
if (!invoiceRef.current) {
  toast.error("Erreur génération PDF");
  return;
}
```

---

## Support & Contact

**Documentation Complète:** Ce fichier
**Backend API:** Voir backend/README.md

---

**Version:** 1.0.0  
**Dernière mise à jour:** 10 Novembre 2025  
**Framework:** React 19.1.1 + Vite 7.2.2
