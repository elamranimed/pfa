# Backend - Guide Complet du Cabinet Médical

## 📋 Table des Matières

1. [Vue d'ensemble](#vue-densemble)
2. [Architecture](#architecture)
3. [Configuration](#configuration)
4. [Modèles de Données](#modèles-de-données)
5. [API Endpoints](#api-endpoints)
6. [Authentification & Autorisation](#authentification--autorisation)
7. [Scénario d'Utilisation](#scénario-dutilisation)

---

## Vue d'ensemble

**Application de Gestion de Cabinet Médical** - Backend RESTful API construit avec Node.js, Express et MongoDB.

### Technologies

- **Runtime:** Node.js v20.13.1
- **Framework:** Express.js
- **Base de données:** MongoDB avec Mongoose
- **Authentification:** JWT (JSON Web Tokens)
- **Sécurité:** bcrypt, helmet, express-rate-limit, express-mongo-sanitize

### Fonctionnalités Principales

- ✅ Gestion des utilisateurs (Admin, Médecin, Secrétaire)
- ✅ Gestion des patients
- ✅ Gestion des rendez-vous
- ✅ Gestion des consultations médicales
- ✅ Gestion des paiements avec génération automatique de factures
- ✅ Paramètres du cabinet configurables
- ✅ Tableaux de bord avec statistiques
- ✅ Système de recherche et filtrage

---

## Architecture

### Structure du Projet

```
backend/
├── controllers/          # Logique métier
│   ├── authController.js
│   ├── patientController.js
│   ├── appointmentController.js
│   ├── consultationController.js
│   ├── paymentController.js
│   ├── userController.js
│   ├── dashboardController.js
│   └── settingsController.js
├── models/              # Schémas Mongoose
│   ├── User.js
│   ├── Patient.js
│   ├── Appointment.js
│   ├── Consultation.js
│   ├── Payment.js
│   └── Settings.js
├── routes/              # Définition des routes
├── middleware/          # Middlewares (auth, errors)
├── utils/              # Fonctions utilitaires
├── config/             # Configuration DB
├── seed.js             # Script de peuplement
└── server.js           # Point d'entrée
```

### Patron MVC (Model-View-Controller)

- **Models:** Définissent la structure des données (Mongoose schemas)
- **Controllers:** Contiennent la logique métier
- **Routes:** Mappent les URLs aux contrôleurs

---

## Configuration

### Variables d'Environnement (.env)

```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/cabinet-medical
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
JWT_REFRESH_EXPIRE=30d
FRONTEND_URL=http://localhost:3000
```

### Démarrage

```bash
# Installation des dépendances
npm install

# Lancer le serveur de développement
npm start

# Peupler la base de données
node seed.js
```

---

## Modèles de Données

### 1. User (Utilisateur)

```javascript
{
  firstName: String,
  lastName: String,
  email: String (unique),
  password: String (hashed),
  role: ["Admin", "Médecin", "Secrétaire"],
  phone: String,
  specialization: String (pour Médecin),
  isActive: Boolean,
  lastLogin: Date
}
```

### 2. Patient

```javascript
{
  firstName: String,
  lastName: String,
  cin: String (unique),
  dateOfBirth: Date,
  gender: ["Homme", "Femme"],
  phone: String,
  email: String,
  address: String,
  medicalHistory: String,
  allergies: String,
  bloodType: String,
  isActive: Boolean
}
```

### 3. Appointment (Rendez-vous)

```javascript
{
  patient: ObjectId (ref: Patient),
  doctor: ObjectId (ref: User),
  appointmentDate: Date,
  startTime: String,
  endTime: String,
  type: ["Consultation", "Suivi", "Urgence"],
  status: ["Programmé", "Confirmé", "En cours", "Terminé", "Annulé", "Absent"],
  reason: String,
  notes: String,
  createdBy: ObjectId (ref: User)
}
```

### 4. Consultation

```javascript
{
  patient: ObjectId (ref: Patient),
  doctor: ObjectId (ref: User),
  appointment: ObjectId (ref: Appointment),
  consultationDate: Date,
  reason: String,
  symptoms: String,
  diagnosis: String,
  treatment: String,
  prescriptions: [String],
  notes: String,
  followUpDate: Date
}
```

### 5. Payment (Paiement)

```javascript
{
  patient: ObjectId (ref: Patient),
  consultation: ObjectId (ref: Consultation),
  amount: Number,
  paymentDate: Date,
  paymentMethod: ["Espèces", "Carte bancaire", "Chèque", "Virement"],
  status: ["Payé", "Annulé", "Remboursé"],
  invoiceNumber: String (auto-généré: INV-YYYYMMDD-XXX),
  transactionId: String (optionnel),
  description: String,
  notes: String
}
```

**🔥 Génération Automatique des Factures:**

```javascript
// Pre-save hook dans Payment.js
invoiceNumber: "INV-20251110-001";
// Format: INV-[DATE]-[SEQUENCE]
// Séquence réinitialisée chaque jour
```

### 6. Settings (Paramètres)

```javascript
{
  cabinetName: String,
  address: String,
  city: String,
  country: String,
  phone: String,
  email: String,
  website: String,
  logo: String,
  updatedBy: ObjectId (ref: User)
}
```

---

## API Endpoints

### Base URL: `http://localhost:5000/api`

### Authentication (`/auth`)

```
POST   /auth/register          # Créer un compte (public)
POST   /auth/login             # Se connecter
POST   /auth/logout            # Se déconnecter
POST   /auth/refresh-token     # Renouveler le token
POST   /auth/forgot-password   # Demander réinitialisation
POST   /auth/reset-password    # Réinitialiser mot de passe
GET    /auth/me                # Profil utilisateur (protégé)
PUT    /auth/update-profile    # Modifier profil (protégé)
PUT    /auth/change-password   # Changer mot de passe (protégé)
```

### Users (`/users`) - Admin uniquement

```
GET    /users                  # Liste des utilisateurs
GET    /users/:id              # Détails d'un utilisateur
POST   /users                  # Créer utilisateur
PUT    /users/:id              # Modifier utilisateur
DELETE /users/:id              # Supprimer utilisateur
PATCH  /users/:id/activate     # Activer utilisateur
PATCH  /users/:id/deactivate   # Désactiver utilisateur
```

### Patients (`/patients`)

```
GET    /patients               # Liste des patients
GET    /patients/:id           # Détails d'un patient
POST   /patients               # Créer patient
PUT    /patients/:id           # Modifier patient
DELETE /patients/:id           # Supprimer patient
GET    /patients/:id/appointments    # Rendez-vous d'un patient
GET    /patients/:id/consultations   # Consultations d'un patient
GET    /patients/:id/payments        # Paiements d'un patient
```

### Appointments (`/appointments`)

```
GET    /appointments           # Liste des rendez-vous
         ?status=Confirmé      # Filtrer par statut
         &date=2025-11-10      # Filtrer par date
         &cin=AB123456         # Rechercher par CIN patient
         &sort=-appointmentDate # Trier
GET    /appointments/:id       # Détails d'un rendez-vous
POST   /appointments           # Créer rendez-vous
PUT    /appointments/:id       # Modifier rendez-vous
DELETE /appointments/:id       # Supprimer rendez-vous
PATCH  /appointments/:id/cancel # Annuler rendez-vous
```

### Consultations (`/consultations`) - Admin & Médecin

```
GET    /consultations          # Liste des consultations
GET    /consultations/:id      # Détails d'une consultation
POST   /consultations          # Créer consultation
PUT    /consultations/:id      # Modifier consultation
DELETE /consultations/:id      # Supprimer consultation
```

### Payments (`/payments`)

```
GET    /payments               # Liste des paiements
GET    /payments/:id           # Détails d'un paiement
POST   /payments               # Créer paiement (génère facture auto)
PUT    /payments/:id           # Modifier paiement
DELETE /payments/:id           # Supprimer paiement
GET    /payments/stats         # Statistiques paiements
```

### Dashboard (`/dashboard`)

```
GET    /dashboard/stats        # Statistiques tableau de bord
GET    /dashboard/charts       # Données pour graphiques
GET    /dashboard/recent       # Activités récentes
```

### Settings (`/settings`)

```
GET    /settings               # Paramètres du cabinet (public)
PUT    /settings               # Modifier paramètres (Admin uniquement)
```

### Search (`/search`)

```
GET    /search?q=...          # Recherche globale
```

---

## Authentification & Autorisation

### JWT Authentication

**Header requis pour les routes protégées:**

```
Authorization: Bearer <token>
```

### Rôles et Permissions

| Fonctionnalité    | Admin         | Médecin                     | Secrétaire         |
| ----------------- | ------------- | --------------------------- | ------------------ |
| **Users**         | ✅ CRUD       | ❌                          | ❌                 |
| **Patients**      | ✅ CRUD       | ✅ Read                     | ✅ CRUD            |
| **Appointments**  | ✅ CRUD       | ✅ Read (ses RDV)           | ✅ CRUD            |
| **Consultations** | ✅ CRUD       | ✅ CRUD (ses consultations) | ❌                 |
| **Payments**      | ✅ CRUD       | ❌                          | ✅ CRUD            |
| **Settings**      | ✅ Modify     | ❌                          | ❌                 |
| **Dashboard**     | ✅ Full stats | ✅ Ses stats                | ✅ Stats générales |

### Middleware d'Autorisation

```javascript
// Protéger une route
router.get("/users", protect, authorize("Admin"), getUsers);

// protect: Vérifie JWT token
// authorize('Admin'): Vérifie le rôle
```

---

## Scénario d'Utilisation

### 📖 Cas d'Usage Complet: Visite Patient

#### **1. Patient Arrive (9:00 AM)**

**Acteur:** Secrétaire (Amina)

```http
# Rechercher le patient par CIN
GET /api/patients?search=AB123456
```

**Si patient existe:**

```http
# Récupérer ses détails
GET /api/patients/507f1f77bcf86cd799439011
```

**Si nouveau patient:**

```http
POST /api/patients
Content-Type: application/json

{
  "firstName": "Fatima",
  "lastName": "Zahra",
  "cin": "AB123456",
  "dateOfBirth": "1985-03-15",
  "gender": "Femme",
  "phone": "0612345678",
  "email": "fatima@email.com",
  "address": "45 Rue Mohammed V, Casablanca",
  "medicalHistory": "Diabète type 2"
}
```

#### **2. Vérifier/Créer Rendez-vous (9:05 AM)**

**Vérifier rendez-vous du jour:**

```http
GET /api/appointments?date=2025-11-10&patient=507f1f77bcf86cd799439011
```

**Si pas de RDV (walk-in), créer:**

```http
POST /api/appointments
Content-Type: application/json

{
  "patient": "507f1f77bcf86cd799439011",
  "doctor": "507f1f77bcf86cd799439022",
  "appointmentDate": "2025-11-10",
  "startTime": "09:30",
  "endTime": "10:00",
  "type": "Consultation",
  "status": "Confirmé",
  "reason": "Contrôle diabète"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "appointment": {
      "_id": "507f1f77bcf86cd799439033",
      "appointmentDate": "2025-11-10",
      "status": "Confirmé"
    }
  }
}
```

#### **3. Consultation Médicale (9:30 AM)**

**Acteur:** Médecin (Dr. Alami)

**Voir ses RDV du jour:**

```http
GET /api/dashboard/stats
```

**Créer la consultation:**

```http
POST /api/consultations
Content-Type: application/json

{
  "patient": "507f1f77bcf86cd799439011",
  "appointment": "507f1f77bcf86cd799439033",
  "consultationDate": "2025-11-10T09:30:00Z",
  "reason": "Contrôle diabète",
  "symptoms": "Aucun symptôme particulier",
  "diagnosis": "Diabète type 2 bien contrôlé",
  "treatment": "Continuer Metformine 850mg x2/jour",
  "prescriptions": ["Metformine 850mg - 2x/jour", "HbA1c à refaire dans 3 mois"],
  "followUpDate": "2026-02-10"
}
```

#### **4. Traitement du Paiement (10:00 AM)**

**Acteur:** Secrétaire

```http
POST /api/payments
Content-Type: application/json

{
  "patient": "507f1f77bcf86cd799439011",
  "consultation": "507f1f77bcf86cd799439044",
  "amount": 300,
  "paymentDate": "2025-11-10T10:00:00Z",
  "paymentMethod": "Carte bancaire",
  "status": "Payé",
  "transactionId": "TXN-20251110-002",
  "description": "Consultation contrôle diabète"
}
```

**Response (Facture auto-générée):**

```json
{
  "success": true,
  "data": {
    "payment": {
      "_id": "507f1f77bcf86cd799439055",
      "invoiceNumber": "INV-20251110-008",
      "amount": 300,
      "status": "Payé",
      "transactionId": "TXN-20251110-002"
    }
  }
}
```

#### **5. Planifier Suivi (Optional)**

```http
POST /api/appointments
Content-Type: application/json

{
  "patient": "507f1f77bcf86cd799439011",
  "doctor": "507f1f77bcf86cd799439022",
  "appointmentDate": "2026-02-10",
  "startTime": "10:00",
  "endTime": "10:30",
  "type": "Suivi",
  "status": "Programmé",
  "reason": "Contrôle HbA1c"
}
```

---

## Fonctionnalités Avancées

### 1. Recherche avec Filtrage

```http
# Rechercher patients par CIN
GET /api/patients?search=AB123

# Filtrer rendez-vous par date et statut
GET /api/appointments?date=2025-11-10&status=Confirmé

# Recherche globale
GET /api/search?q=Fatima
```

### 2. Statistiques Dashboard

**Admin/Secrétaire:**

```http
GET /api/dashboard/stats
```

**Response:**

```json
{
  "overview": {
    "totalPatients": 9,
    "todayAppointments": 5,
    "pendingAppointments": 3,
    "todayRevenue": 1200,
    "monthRevenue": 12300
  },
  "recentAppointments": [...],
  "recentPayments": [...]
}
```

**Médecin:**

```json
{
  "doctorStats": {
    "todayAppointments": 3,
    "totalPatients": 25,
    "todayConsultations": 2,
    "monthConsultations": 45
  }
}
```

### 3. Génération Automatique Factures

**Comment ça marche:**

- Pre-save hook dans `Payment.js`
- Format: `INV-YYYYMMDD-XXX`
- Séquence auto-incrémentée par jour
- Unique garanti par index MongoDB

**Exemples:**

```
INV-20251110-001  (Première facture du jour)
INV-20251110-002  (Deuxième facture)
INV-20251111-001  (Nouvelle journée, séquence reset)
```

---

## Gestion des Erreurs

### Codes de Réponse HTTP

- **200:** OK - Requête réussie
- **201:** Created - Ressource créée
- **400:** Bad Request - Données invalides
- **401:** Unauthorized - Non authentifié
- **403:** Forbidden - Non autorisé (mauvais rôle)
- **404:** Not Found - Ressource inexistante
- **500:** Internal Server Error - Erreur serveur

### Format des Erreurs

```json
{
  "success": false,
  "message": "Message d'erreur",
  "errors": {
    "field": "Détails de l'erreur"
  }
}
```

---

## Sécurité

### Mesures Implémentées

- ✅ **JWT Authentication** - Tokens sécurisés
- ✅ **Password Hashing** - bcrypt avec salt rounds
- ✅ **Rate Limiting** - 100 requêtes/15min
- ✅ **Helmet.js** - Headers de sécurité HTTP
- ✅ **Mongo Sanitize** - Protection injection NoSQL
- ✅ **CORS** - Origine frontend autorisée uniquement
- ✅ **Role-Based Access Control** - Permissions granulaires

---

## Maintenance

### Commandes Utiles

```bash
# Réinitialiser la base de données
node seed.js

# Vérifier les logs
npm start

# Tests (à implémenter)
npm test
```

### Comptes de Test (après seed.js)

```
Admin:      admin@cabinet.com / password123
Médecin 1:  dr.alami@cabinet.com / password123
Médecin 2:  dr.idrissi@cabinet.com / password123
Médecin 3:  dr.tazi@cabinet.com / password123
Secrétaire 1: secretaire1@cabinet.com / password123
Secrétaire 2: secretaire2@cabinet.com / password123
```

---

## Support & Contact

Pour toute question ou problème:

- **Email:** support@cabinet.ma
- **GitHub:** [Repository](https://github.com/IlyassChadli-js/pfa-backend)

---

**Version:** 1.0.0  
**Dernière mise à jour:** 10 Novembre 2025
