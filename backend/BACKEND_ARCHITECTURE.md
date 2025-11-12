# 🏗️ Backend Architecture Documentation

## 📖 Table of Contents

1. [Project Overview](#project-overview)
2. [Folder Structure](#folder-structure)
3. [MVC Architecture](#mvc-architecture)
4. [Database Models](#database-models)
5. [Model Relationships Diagram](#model-relationships-diagram)
6. [Role-Based Access Control](#role-based-access-control)
7. [API Endpoints by Role](#api-endpoints-by-role)
8. [Middleware](#middleware)
9. [Utilities](#utilities)

---

## 📋 Project Overview

**Project Name:** Gestion Cabinet Médical (Medical Cabinet Management System)  
**Architecture Pattern:** MVC (Model-View-Controller)  
**Database:** MongoDB with Mongoose ODM  
**Authentication:** JWT (JSON Web Tokens)  
**Authorization:** Role-Based Access Control (RBAC)

### Technology Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose
- **Authentication:** JWT + bcrypt
- **Validation:** express-validator
- **Security:** helmet, cors, express-mongo-sanitize, express-rate-limit

---

## 📁 Folder Structure

```
backend/
│
├── config/                    # Configuration files
│   └── database.js           # MongoDB connection configuration
│
├── controllers/              # Business logic (Controller layer)
│   ├── appointmentController.js   # Appointment CRUD operations
│   ├── authController.js          # Authentication & authorization
│   ├── consultationController.js  # Consultation management
│   ├── dashboardController.js     # Dashboard statistics
│   ├── patientController.js       # Patient management
│   ├── paymentController.js       # Payment processing
│   ├── searchController.js        # Global search functionality
│   └── userController.js          # User management
│
├── middleware/               # Custom middleware
│   ├── auth.js              # JWT verification & role authorization
│   ├── errorHandler.js      # Global error handling
│   └── validator.js         # Input validation schemas
│
├── models/                   # Data models (Model layer)
│   ├── Appointment.js       # Appointment schema
│   ├── Consultation.js      # Consultation schema
│   ├── Patient.js           # Patient schema
│   ├── Payment.js           # Payment schema
│   └── User.js              # User schema
│
├── routes/                   # API routes (Router layer)
│   ├── appointmentRoutes.js  # /api/appointments
│   ├── authRoutes.js         # /api/auth
│   ├── consultationRoutes.js # /api/consultations
│   ├── dashboardRoutes.js    # /api/dashboard
│   ├── patientRoutes.js      # /api/patients
│   ├── paymentRoutes.js      # /api/payments
│   ├── searchRoutes.js       # /api/search
│   └── userRoutes.js         # /api/users
│
├── utils/                    # Utility functions
│   ├── email.js             # Email sending functionality
│   ├── jwt.js               # JWT token generation/verification
│   └── seed.js              # Database seeding script
│
├── .env                      # Environment variables (not in git)
├── .env.example             # Example environment variables
├── .gitignore               # Git ignore rules
├── package.json             # Project dependencies
└── server.js                # Application entry point
```

### 📂 Detailed Folder Descriptions

#### 1. **config/** - Configuration

Contains all configuration files for the application.

**Files:**

- `database.js` - MongoDB connection setup using Mongoose
  - Handles connection to MongoDB
  - Error handling for connection failures
  - Connection event listeners

#### 2. **controllers/** - Business Logic (Controller Layer)

Contains all business logic and data processing. Controllers receive requests from routes, interact with models, and send responses.

**Files:**

- `authController.js` - Handles authentication operations

  - `register()` - Register new user (Admin only)
  - `login()` - User login with JWT token generation
  - `logout()` - User logout
  - `forgotPassword()` - Send password reset email
  - `resetPassword()` - Reset password with token
  - `getCurrentUser()` - Get logged-in user details
  - `updatePassword()` - Change user password

- `patientController.js` - Patient management

  - `createPatient()` - Create new patient
  - `getPatients()` - Get all patients (with pagination, search, filters)
  - `getPatient()` - Get single patient by ID
  - `updatePatient()` - Update patient information
  - `deletePatient()` - Delete patient (soft delete)
  - `getPatientHistory()` - Get patient's medical history
  - `getPatientStats()` - Get patient statistics

- `appointmentController.js` - Appointment scheduling

  - `createAppointment()` - Schedule new appointment
  - `getAppointments()` - Get all appointments (with filters)
  - `getTodayAppointments()` - Get today's appointments
  - `getAppointment()` - Get single appointment
  - `updateAppointment()` - Update appointment
  - `cancelAppointment()` - Cancel appointment
  - `sendReminder()` - Send appointment reminder email
  - `getDoctorSchedule()` - Get doctor's schedule

- `consultationController.js` - Medical consultations

  - `createConsultation()` - Create consultation record
  - `getConsultations()` - Get all consultations
  - `getConsultation()` - Get single consultation
  - `updateConsultation()` - Update consultation
  - `deleteConsultation()` - Delete consultation
  - `getPatientConsultationHistory()` - Get patient's consultation history
  - `getConsultationStats()` - Get consultation statistics

- `paymentController.js` - Payment processing

  - `createPayment()` - Record new payment
  - `getPayments()` - Get all payments
  - `getPayment()` - Get single payment
  - `updatePayment()` - Update payment
  - `getPatientPaymentHistory()` - Get patient's payment history
  - `getPaymentStats()` - Get payment statistics
  - `getMonthlyRevenue()` - Get monthly revenue data

- `userController.js` - User management

  - `getUsers()` - Get all users (Admin only)
  - `getUser()` - Get single user
  - `getDoctors()` - Get all doctors
  - `updateUser()` - Update user information
  - `deleteUser()` - Delete user
  - `toggleUserStatus()` - Activate/Deactivate user

- `dashboardController.js` - Dashboard statistics

  - `getStats()` - Get dashboard statistics
  - `getCharts()` - Get chart data
  - `getRecentActivity()` - Get recent activity

- `searchController.js` - Global search
  - `globalSearch()` - Search across all entities
  - `searchPatients()` - Search patients
  - `searchDoctors()` - Search doctors

#### 3. **middleware/** - Custom Middleware

Middleware functions that process requests before they reach controllers.

**Files:**

- `auth.js` - Authentication & Authorization

  - `protect()` - Verify JWT token and authenticate user
  - `authorize(...roles)` - Check if user has required role

- `errorHandler.js` - Error handling

  - `errorHandler()` - Global error handler
  - `notFound()` - 404 handler

- `validator.js` - Input validation
  - Validation schemas for all entities
  - Custom validation rules
  - Error formatting

#### 4. **models/** - Data Models (Model Layer)

Mongoose schemas defining the structure of MongoDB documents.

**Files:**

- `User.js` - User/Staff model (Admin, Médecin, Secrétaire)
- `Patient.js` - Patient information model
- `Appointment.js` - Appointment scheduling model
- `Consultation.js` - Medical consultation records
- `Payment.js` - Payment transactions

#### 5. **routes/** - API Routes (Router Layer)

Define API endpoints and connect them to controllers.

**Files:**

- `authRoutes.js` - Authentication routes (`/api/auth`)
- `patientRoutes.js` - Patient routes (`/api/patients`)
- `appointmentRoutes.js` - Appointment routes (`/api/appointments`)
- `consultationRoutes.js` - Consultation routes (`/api/consultations`)
- `paymentRoutes.js` - Payment routes (`/api/payments`)
- `userRoutes.js` - User routes (`/api/users`)
- `dashboardRoutes.js` - Dashboard routes (`/api/dashboard`)
- `searchRoutes.js` - Search routes (`/api/search`)

#### 6. **utils/** - Utility Functions

Helper functions used across the application.

**Files:**

- `email.js` - Email sending functionality (Nodemailer)
- `jwt.js` - JWT token generation and verification
- `seed.js` - Database seeding for initial data

---

## 🏛️ MVC Architecture

### What is MVC?

**MVC (Model-View-Controller)** is a software architectural pattern that separates an application into three interconnected components.

```
┌─────────────────────────────────────────────────────────────┐
│                    CLIENT (Frontend)                         │
│                  React Application                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ HTTP Request (API Call)
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    ROUTER LAYER                              │
│  - Receives HTTP requests                                    │
│  - Maps URLs to controller functions                         │
│  - Applies middleware (auth, validation)                     │
│                                                              │
│  Files: routes/*.js                                          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Route to Controller
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                  CONTROLLER LAYER                            │
│  - Handles business logic                                    │
│  - Processes requests                                        │
│  - Interacts with models                                     │
│  - Sends responses                                           │
│                                                              │
│  Files: controllers/*.js                                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Query/Update Data
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    MODEL LAYER                               │
│  - Defines data structure (schemas)                          │
│  - Database operations (CRUD)                                │
│  - Data validation                                           │
│  - Business rules                                            │
│                                                              │
│  Files: models/*.js                                          │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ MongoDB Queries
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE                                  │
│                    MongoDB                                   │
└─────────────────────────────────────────────────────────────┘
```

### Implementation in Our Project

#### 1. **Model (Data Layer)**

Located in `models/` folder.

**Responsibilities:**

- Define data schema using Mongoose
- Data validation rules
- Database indexes
- Model methods and hooks
- Relationships between collections

**Example - Patient Model:**

```javascript
// models/Patient.js
const patientSchema = new mongoose.Schema({
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  dateOfBirth: { type: Date, required: true },
  // ... other fields
});

export default mongoose.model("Patient", patientSchema);
```

#### 2. **Controller (Business Logic Layer)**

Located in `controllers/` folder.

**Responsibilities:**

- Receive requests from routes
- Validate input data
- Perform business logic
- Interact with models
- Handle errors
- Send responses

**Example - Patient Controller:**

```javascript
// controllers/patientController.js
export const createPatient = async (req, res) => {
  try {
    // Business logic
    const patient = await Patient.create(req.body);

    // Send response
    res.status(201).json({
      success: true,
      data: { patient },
    });
  } catch (error) {
    // Error handling
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
```

#### 3. **View (Presentation Layer)**

In a traditional MVC, the View would be server-side templates. In our case, we have a **separate frontend (React)**, so:

- Backend sends JSON responses
- Frontend (React) handles the "View" layer
- This is called **RESTful API architecture**

#### 4. **Router (URL Mapping Layer)**

Located in `routes/` folder.

**Responsibilities:**

- Map URLs to controller functions
- Apply middleware (authentication, validation)
- Define HTTP methods (GET, POST, PUT, DELETE)

**Example - Patient Routes:**

```javascript
// routes/patientRoutes.js
router.post("/", protect, authorize("Admin", "Secrétaire"), createPatient);
router.get("/", protect, getPatients);
router.get("/:id", protect, getPatient);
```

### Request Flow Example

**Creating a new patient:**

```
1. Frontend: POST /api/patients with patient data
                    ↓
2. Router: patientRoutes.js receives request
                    ↓
3. Middleware: protect() - verifies JWT token
                    ↓
4. Middleware: authorize('Admin', 'Secrétaire') - checks role
                    ↓
5. Middleware: validatePatient - validates input data
                    ↓
6. Controller: patientController.createPatient()
   - Processes data
   - Creates patient in database
                    ↓
7. Model: Patient.create() - saves to MongoDB
                    ↓
8. Controller: Sends JSON response
                    ↓
9. Frontend: Receives success/error response
```

---

## 🗄️ Database Models

### 1. **User Model** (`models/User.js`)

**Purpose:** Store staff information (Admin, Doctors, Secretaries)

**Key Fields:**

```javascript
{
  firstName: String,           // Required
  lastName: String,            // Required
  email: String,               // Unique, required
  password: String,            // Hashed with bcrypt
  role: String,                // Admin | Médecin | Secrétaire
  phone: String,               // Required
  specialization: String,      // For doctors
  schedule: [{                 // Doctor's schedule
    day: String,
    startTime: String,
    endTime: String
  }],
  isActive: Boolean,           // Account status
  resetPasswordToken: String,
  resetPasswordExpire: Date,
  lastLogin: Date,
  createdBy: ObjectId          // Reference to User
}
```

**Methods:**

- `comparePassword()` - Compare plain password with hashed password
- `generateResetPasswordToken()` - Generate password reset token

**Hooks:**

- `pre('save')` - Hash password before saving

### 2. **Patient Model** (`models/Patient.js`)

**Purpose:** Store patient information and medical history

**Key Fields:**

```javascript
{
  firstName: String,           // Required
  lastName: String,            // Required
  dateOfBirth: Date,           // Required
  gender: String,              // Homme | Femme | Autre
  phone: String,               // Required, unique
  email: String,               // Optional
  address: {
    street: String,
    city: String,
    postalCode: String
  },
  cin: String,                 // Unique ID card number
  bloodGroup: String,          // A+, A-, B+, B-, AB+, AB-, O+, O-
  allergies: [String],         // List of allergies
  chronicDiseases: [String],   // List of chronic diseases
  emergencyContact: {
    name: String,
    relationship: String,
    phone: String
  },
  insurance: {
    provider: String,
    policyNumber: String,
    expiryDate: Date
  },
  notes: String,
  isActive: Boolean,
  registeredBy: ObjectId,      // Reference to User
  lastVisit: Date
}
```

**Virtual Fields:**

- `age` - Calculated from dateOfBirth
- `fullName` - firstName + lastName

### 3. **Appointment Model** (`models/Appointment.js`)

**Purpose:** Manage appointment scheduling

**Key Fields:**

```javascript
{
  patient: ObjectId,           // Reference to Patient (required)
  doctor: ObjectId,            // Reference to User (required)
  appointmentDate: Date,       // Required, must be future date
  startTime: String,           // Format: "HH:MM"
  endTime: String,             // Format: "HH:MM"
  duration: Number,            // In minutes (15-240)
  reason: String,              // Required
  status: String,              // Programmé | Confirmé | En cours | Terminé | Annulé | Absent
  type: String,                // Consultation | Contrôle | Urgence | Autre
  notes: String,
  reminderSent: Boolean,
  cancelReason: String,
  cancelledBy: ObjectId,       // Reference to User
  cancelledAt: Date,
  createdBy: ObjectId          // Reference to User
}
```

**Indexes:**

- `{ patient: 1, appointmentDate: -1 }`
- `{ doctor: 1, appointmentDate: 1 }`
- `{ appointmentDate: 1, status: 1 }`

### 4. **Consultation Model** (`models/Consultation.js`)

**Purpose:** Store medical consultation records

**Key Fields:**

```javascript
{
  patient: ObjectId,           // Reference to Patient (required)
  doctor: ObjectId,            // Reference to User (required)
  appointment: ObjectId,       // Reference to Appointment (optional)
  consultationDate: Date,      // Required
  chiefComplaint: String,      // Main reason for visit
  symptoms: [String],          // List of symptoms
  vitalSigns: {
    bloodPressure: {
      systolic: Number,
      diastolic: Number
    },
    heartRate: Number,
    temperature: Number,
    weight: Number,
    height: Number,
    oxygenSaturation: Number
  },
  physicalExamination: String,
  diagnosis: String,           // Required
  prescriptions: [{
    medication: String,
    dosage: String,
    frequency: String,
    duration: String,
    instructions: String
  }],
  labTests: [{
    testName: String,
    results: String,
    date: Date
  }],
  treatmentPlan: String,
  followUpInstructions: String,
  followUpDate: Date,
  notes: String,
  attachments: [{
    fileName: String,
    fileUrl: String,
    fileType: String
  }]
}
```

**Virtual Fields:**

- `bmi` - Calculated from weight and height

### 5. **Payment Model** (`models/Payment.js`)

**Purpose:** Track financial transactions

**Key Fields:**

```javascript
{
  patient: ObjectId,           // Reference to Patient (required)
  consultation: ObjectId,      // Reference to Consultation (optional)
  amount: Number,              // Required, must be positive
  paymentDate: Date,           // Required
  paymentMethod: String,       // Espèces | Carte bancaire | Chèque | Virement | Autre
  status: String,              // Payé | En attente | Annulé | Remboursé
  transactionId: String,       // For electronic payments
  description: String,
  invoiceNumber: String,       // Auto-generated, unique
  notes: String,
  refundReason: String,
  refundDate: Date,
  createdBy: ObjectId,         // Reference to User
  updatedBy: ObjectId          // Reference to User
}
```

**Hooks:**

- `pre('save')` - Auto-generate invoice number (format: INV-YYYY-NNNNNN)

**Indexes:**

- `{ patient: 1, paymentDate: -1 }`
- `{ paymentDate: 1 }`
- `{ status: 1 }`

---

## 🔗 Model Relationships Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                     DATABASE RELATIONSHIPS                          │
└─────────────────────────────────────────────────────────────────────┘

                        ┌──────────────┐
                        │     USER     │
                        │ (Médecin,    │
                        │  Secrétaire, │
                        │  Admin)      │
                        └───┬──────┬───┘
                            │      │
                            │      │ createdBy
                            │      │
        ┌───────────────────┘      └────────────────────┐
        │ doctor                                 registeredBy
        │                                                 │
        ▼                                                 ▼
┌───────────────┐                              ┌──────────────┐
│  APPOINTMENT  │                              │   PATIENT    │
│               │◄─────────────────────────────┤              │
│  - date       │         patient              │ - firstName  │
│  - time       │                              │ - lastName   │
│  - status     │                              │ - cin        │
│  - reason     │                              │ - phone      │
└───────┬───────┘                              └──────┬───────┘
        │                                             │
        │ appointment (optional)                      │
        │                                             │
        ▼                                             │
┌───────────────┐                                     │
│ CONSULTATION  │                                     │
│               │◄────────────────────────────────────┘
│ - diagnosis   │         patient
│ - prescription│
│ - vital signs │
│ - notes       │
└───────┬───────┘
        │
        │ consultation (optional)
        │
        ▼
┌───────────────┐
│   PAYMENT     │
│               │
│ - amount      │
│ - method      │
│ - invoice#    │
└───────────────┘


┌─────────────────────────────────────────────────────────────────┐
│                    DETAILED RELATIONSHIPS                        │
└─────────────────────────────────────────────────────────────────┘

1. USER → PATIENT (One-to-Many)
   - One user (secretary/admin) can register many patients
   - Field: Patient.registeredBy → User._id

2. USER → USER (One-to-Many - Self Reference)
   - One admin can create many users
   - Field: User.createdBy → User._id

3. USER (Doctor) → APPOINTMENT (One-to-Many)
   - One doctor can have many appointments
   - Field: Appointment.doctor → User._id

4. PATIENT → APPOINTMENT (One-to-Many)
   - One patient can have many appointments
   - Field: Appointment.patient → Patient._id

5. USER (Doctor) → CONSULTATION (One-to-Many)
   - One doctor can conduct many consultations
   - Field: Consultation.doctor → User._id

6. PATIENT → CONSULTATION (One-to-Many)
   - One patient can have many consultations
   - Field: Consultation.patient → Patient._id

7. APPOINTMENT → CONSULTATION (One-to-One - Optional)
   - One appointment can lead to one consultation
   - Field: Consultation.appointment → Appointment._id

8. PATIENT → PAYMENT (One-to-Many)
   - One patient can make many payments
   - Field: Payment.patient → Patient._id

9. CONSULTATION → PAYMENT (One-to-One - Optional)
   - One consultation can have one payment
   - Field: Payment.consultation → Consultation._id


┌─────────────────────────────────────────────────────────────────┐
│                    RELATIONSHIP TYPES                            │
└─────────────────────────────────────────────────────────────────┘

REQUIRED Relationships:
  ✓ Appointment must have Patient and Doctor
  ✓ Consultation must have Patient and Doctor
  ✓ Payment must have Patient

OPTIONAL Relationships:
  ○ Consultation can optionally link to Appointment
  ○ Payment can optionally link to Consultation
  ○ User can optionally be created by another User
  ○ Patient can optionally be registered by a User

CARDINALITY:
  - User (1) ←→ (N) Appointments
  - Patient (1) ←→ (N) Appointments
  - User (1) ←→ (N) Consultations
  - Patient (1) ←→ (N) Consultations
  - Patient (1) ←→ (N) Payments
  - Appointment (1) ←→ (0..1) Consultation
  - Consultation (1) ←→ (0..1) Payment
```

### Relationship Examples

#### Example 1: Complete Patient Journey

```
1. Secretary creates Patient record
   Patient.registeredBy → Secretary (User)

2. Secretary schedules Appointment
   Appointment.patient → Patient
   Appointment.doctor → Doctor (User)
   Appointment.createdBy → Secretary (User)

3. Doctor conducts Consultation
   Consultation.patient → Patient
   Consultation.doctor → Doctor (User)
   Consultation.appointment → Appointment

4. Secretary records Payment
   Payment.patient → Patient
   Payment.consultation → Consultation
   Payment.createdBy → Secretary (User)
```

#### Example 2: Walk-in Consultation (No Appointment)

```
1. Patient walks in
2. Doctor creates Consultation directly
   Consultation.patient → Patient
   Consultation.doctor → Doctor (User)
   Consultation.appointment → null (no appointment)

3. Secretary records Payment
   Payment.patient → Patient
   Payment.consultation → Consultation
```

---

## 🔐 Role-Based Access Control (RBAC)

### User Roles

The system has three distinct roles:

```
┌─────────────────────────────────────────────────────────────┐
│                         ROLES                                │
└─────────────────────────────────────────────────────────────┘

1. ADMIN (Administrateur)
   - Full system access
   - User management
   - System configuration
   - All reports and statistics

2. MÉDECIN (Doctor)
   - Patient medical records (read)
   - Appointments (view own schedule)
   - Consultations (create, edit, view)
   - Medical history access

3. SECRÉTAIRE (Secretary)
   - Patient management
   - Appointment scheduling
   - Payment processing
   - Basic reports
```

### Role Permissions Matrix

| Feature                           | Admin | Médecin | Secrétaire |
| --------------------------------- | :---: | :-----: | :--------: |
| **Authentication**                |
| Login                             |  ✅   |   ✅    |     ✅     |
| Logout                            |  ✅   |   ✅    |     ✅     |
| Update own password               |  ✅   |   ✅    |     ✅     |
| **User Management**               |
| Create user                       |  ✅   |   ❌    |     ❌     |
| View all users                    |  ✅   |   ❌    |     ❌     |
| View doctors list                 |  ✅   |   ❌    |     ✅     |
| Update user                       |  ✅   |   ❌    |     ❌     |
| Delete user                       |  ✅   |   ❌    |     ❌     |
| Activate/Deactivate user          |  ✅   |   ❌    |     ❌     |
| **Patient Management**            |
| View patients                     |  ✅   |   ✅    |     ✅     |
| Create patient                    |  ✅   |   ❌    |     ✅     |
| Update patient                    |  ✅   |   ❌    |     ✅     |
| Delete patient                    |  ✅   |   ❌    |     ✅     |
| View patient history              |  ✅   |   ✅    |     ✅     |
| View patient stats                |  ✅   |   ❌    |     ❌     |
| **Appointments**                  |
| View appointments                 |  ✅   |   ✅    |     ✅     |
| Create appointment                |  ✅   |   ❌    |     ✅     |
| Update appointment                |  ✅   |   ❌    |     ✅     |
| Cancel appointment                |  ✅   |   ❌    |     ✅     |
| View today's appointments         |  ✅   |   ✅    |     ✅     |
| View doctor schedule              |  ✅   |   ❌    |     ✅     |
| Send reminder                     |  ✅   |   ❌    |     ✅     |
| **Consultations**                 |
| View consultations                |  ✅   |   ✅    |     ❌     |
| Create consultation               |  ❌   |   ✅    |     ❌     |
| Update consultation               |  ❌   |   ✅    |     ❌     |
| Delete consultation               |  ✅   |   ✅    |     ❌     |
| View patient consultation history |  ✅   |   ✅    |     ❌     |
| View consultation stats           |  ✅   |   ✅    |     ❌     |
| **Payments**                      |
| View payments                     |  ✅   |   ❌    |     ✅     |
| Create payment                    |  ✅   |   ❌    |     ✅     |
| Update payment                    |  ✅   |   ❌    |     ✅     |
| View patient payment history      |  ✅   |   ❌    |     ✅     |
| View payment stats                |  ✅   |   ❌    |     ✅     |
| View monthly revenue              |  ✅   |   ❌    |     ❌     |
| **Dashboard**                     |
| View dashboard                    |  ✅   |   ✅    |     ✅     |
| View all statistics               |  ✅   |   ❌    |     ❌     |
| View own statistics               |  ✅   |   ✅    |     ✅     |
| **Search**                        |
| Global search                     |  ✅   |   ✅    |     ✅     |
| Search patients                   |  ✅   |   ✅    |     ✅     |
| Search doctors                    |  ✅   |   ✅    |     ✅     |

### Legend:

- ✅ = Full access
- ❌ = No access
- 🔶 = Limited access (own records only)

---

## 🛣️ API Endpoints by Role

### Authentication Endpoints (`/api/auth`)

| Method | Endpoint                      | Access       | Description            |
| ------ | ----------------------------- | ------------ | ---------------------- |
| POST   | `/auth/register`              | Admin + Auth | Register new user      |
| POST   | `/auth/login`                 | Public       | User login             |
| POST   | `/auth/logout`                | Auth         | User logout            |
| GET    | `/auth/me`                    | Auth         | Get current user       |
| POST   | `/auth/forgot-password`       | Public       | Request password reset |
| PUT    | `/auth/reset-password/:token` | Public       | Reset password         |
| PUT    | `/auth/update-password`       | Auth         | Update password        |

### Patient Endpoints (`/api/patients`)

| Method | Endpoint                | Access                     | Description            |
| ------ | ----------------------- | -------------------------- | ---------------------- |
| GET    | `/patients`             | Admin, Médecin, Secrétaire | Get all patients       |
| POST   | `/patients`             | Admin, Secrétaire          | Create patient         |
| GET    | `/patients/stats`       | Admin                      | Get patient statistics |
| GET    | `/patients/:id`         | Admin, Médecin, Secrétaire | Get patient by ID      |
| PUT    | `/patients/:id`         | Admin, Secrétaire          | Update patient         |
| DELETE | `/patients/:id`         | Admin, Secrétaire          | Delete patient         |
| GET    | `/patients/:id/history` | Admin, Médecin, Secrétaire | Get patient history    |

### Appointment Endpoints (`/api/appointments`)

| Method | Endpoint                                  | Access                     | Description              |
| ------ | ----------------------------------------- | -------------------------- | ------------------------ |
| GET    | `/appointments`                           | Admin, Médecin, Secrétaire | Get all appointments     |
| POST   | `/appointments`                           | Admin, Secrétaire          | Create appointment       |
| GET    | `/appointments/today`                     | Admin, Médecin, Secrétaire | Get today's appointments |
| GET    | `/appointments/doctor/:doctorId/schedule` | Admin, Secrétaire          | Get doctor schedule      |
| GET    | `/appointments/:id`                       | Admin, Médecin, Secrétaire | Get appointment by ID    |
| PUT    | `/appointments/:id`                       | Admin, Secrétaire          | Update appointment       |
| PUT    | `/appointments/:id/cancel`                | Admin, Secrétaire          | Cancel appointment       |
| POST   | `/appointments/:id/send-reminder`         | Admin, Secrétaire          | Send reminder            |

### Consultation Endpoints (`/api/consultations`)

| Method | Endpoint                                    | Access         | Description                      |
| ------ | ------------------------------------------- | -------------- | -------------------------------- |
| GET    | `/consultations`                            | Admin, Médecin | Get all consultations            |
| POST   | `/consultations`                            | Médecin        | Create consultation              |
| GET    | `/consultations/stats`                      | Admin, Médecin | Get consultation stats           |
| GET    | `/consultations/patient/:patientId/history` | Admin, Médecin | Get patient consultation history |
| GET    | `/consultations/:id`                        | Admin, Médecin | Get consultation by ID           |
| PUT    | `/consultations/:id`                        | Médecin        | Update consultation              |
| DELETE | `/consultations/:id`                        | Admin, Médecin | Delete consultation              |

### Payment Endpoints (`/api/payments`)

| Method | Endpoint                               | Access            | Description                 |
| ------ | -------------------------------------- | ----------------- | --------------------------- |
| GET    | `/payments`                            | Admin, Secrétaire | Get all payments            |
| POST   | `/payments`                            | Admin, Secrétaire | Create payment              |
| GET    | `/payments/stats`                      | Admin, Secrétaire | Get payment stats           |
| GET    | `/payments/revenue/monthly`            | Admin             | Get monthly revenue         |
| GET    | `/payments/patient/:patientId/history` | Admin, Secrétaire | Get patient payment history |
| GET    | `/payments/:id`                        | Admin, Secrétaire | Get payment by ID           |
| PUT    | `/payments/:id`                        | Admin, Secrétaire | Update payment              |

### User Endpoints (`/api/users`)

| Method | Endpoint                   | Access            | Description        |
| ------ | -------------------------- | ----------------- | ------------------ |
| GET    | `/users`                   | Admin             | Get all users      |
| GET    | `/users/doctors`           | Admin, Secrétaire | Get all doctors    |
| GET    | `/users/:id`               | Admin             | Get user by ID     |
| PUT    | `/users/:id`               | Admin             | Update user        |
| DELETE | `/users/:id`               | Admin             | Delete user        |
| PUT    | `/users/:id/toggle-status` | Admin             | Toggle user status |

### Dashboard Endpoints (`/api/dashboard`)

| Method | Endpoint                     | Access | Description              |
| ------ | ---------------------------- | ------ | ------------------------ |
| GET    | `/dashboard/stats`           | Auth   | Get dashboard statistics |
| GET    | `/dashboard/charts`          | Auth   | Get chart data           |
| GET    | `/dashboard/recent-activity` | Auth   | Get recent activity      |

### Search Endpoints (`/api/search`)

| Method | Endpoint           | Access | Description     |
| ------ | ------------------ | ------ | --------------- |
| GET    | `/search`          | Auth   | Global search   |
| GET    | `/search/patients` | Auth   | Search patients |
| GET    | `/search/doctors`  | Auth   | Search doctors  |

---

## 🛡️ Middleware

### 1. Authentication Middleware (`middleware/auth.js`)

#### `protect()`

- **Purpose:** Verify JWT token and authenticate user
- **Process:**
  1. Extract token from Authorization header
  2. Verify token using JWT secret
  3. Decode token to get user ID
  4. Fetch user from database
  5. Attach user to request object
  6. Continue to next middleware/controller

```javascript
// Usage in routes
router.get("/patients", protect, getPatients);
```

#### `authorize(...roles)`

- **Purpose:** Check if authenticated user has required role
- **Parameters:** List of allowed roles
- **Process:**
  1. Check if user role matches any allowed roles
  2. If match, continue to controller
  3. If no match, return 403 Forbidden

```javascript
// Usage in routes
router.post(
  "/patients",
  protect,
  authorize("Admin", "Secrétaire"),
  createPatient
);
```

### 2. Error Handler Middleware (`middleware/errorHandler.js`)

#### `errorHandler()`

- **Purpose:** Global error handler
- **Handles:**
  - Mongoose validation errors
  - MongoDB duplicate key errors
  - JWT errors
  - Custom errors
  - Generic errors

#### `notFound()`

- **Purpose:** Handle 404 Not Found errors
- **Used:** For undefined routes

### 3. Validation Middleware (`middleware/validator.js`)

#### Validation Functions

- `validateRegister` - Validate user registration
- `validateLogin` - Validate login credentials
- `validatePatient` - Validate patient data
- `validateAppointment` - Validate appointment data
- `validateConsultation` - Validate consultation data
- `validatePayment` - Validate payment data
- `validateId` - Validate MongoDB ObjectId

**Uses:** express-validator library

---

## 🔧 Utilities

### 1. Email Utility (`utils/email.js`)

**Purpose:** Send emails using Nodemailer

**Functions:**

- `sendEmail(options)` - Send any email
- `sendPasswordResetEmail(email, resetToken)` - Send password reset email
- `sendAppointmentReminder(appointment)` - Send appointment reminder

**Configuration:**

- Uses Gmail SMTP by default
- Configurable via environment variables

### 2. JWT Utility (`utils/jwt.js`)

**Purpose:** JWT token generation and verification

**Functions:**

- `generateToken(userId)` - Generate access token
- `generateRefreshToken(userId)` - Generate refresh token
- `verifyToken(token)` - Verify and decode token

**Configuration:**

- Token expiry: 7 days (configurable)
- Secret key from environment variables

### 3. Seed Utility (`utils/seed.js`)

**Purpose:** Populate database with initial data

**Seeds:**

- Admin user
- Sample patients
- Sample doctors
- Sample appointments

**Usage:**

```bash
node utils/seed.js
```

---

## 🔒 Security Features

### 1. Authentication

- ✅ JWT-based authentication
- ✅ Password hashing with bcrypt (10 rounds)
- ✅ Token expiration
- ✅ Password reset tokens with expiry

### 2. Authorization

- ✅ Role-based access control (RBAC)
- ✅ Protected routes
- ✅ Role verification middleware

### 3. Input Validation

- ✅ express-validator for input validation
- ✅ Mongoose schema validation
- ✅ Custom validation rules

### 4. Security Middleware

- ✅ helmet - Sets security headers
- ✅ cors - Cross-Origin Resource Sharing
- ✅ express-mongo-sanitize - Prevents MongoDB injection
- ✅ express-rate-limit - Rate limiting

### 5. Data Protection

- ✅ Password not returned in responses (select: false)
- ✅ Sensitive data encryption
- ✅ Environment variables for secrets

---

## 📊 Response Format

### Success Response

```javascript
{
  "success": true,
  "data": {
    "patients": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "pages": 5,
      "total": 50
    }
  }
}
```

### Error Response

```javascript
{
  "success": false,
  "message": "Error message here",
  "errors": [
    {
      "field": "email",
      "message": "Email is required"
    }
  ]
}
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (v4.4 or higher)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Update .env with your configuration

# Seed database (optional)
node utils/seed.js

# Start development server
npm run dev
```

### Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/gestion-cabinet-medicale
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:5173
EMAIL_SERVICE=gmail
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
```

---

## 📚 Additional Resources

### Documentation Files

- `README.md` - Project overview
- `API_GUIDE.md` - Detailed API documentation
- `POSTMAN_GUIDE.md` - Postman collection guide
- `QUICK_START.md` - Quick start guide

### Key Packages

- **express** - Web framework
- **mongoose** - MongoDB ODM
- **bcryptjs** - Password hashing
- **jsonwebtoken** - JWT implementation
- **express-validator** - Input validation
- **nodemailer** - Email sending
- **helmet** - Security headers
- **cors** - CORS handling

---

## 📝 Summary

This backend implements a complete **Medical Cabinet Management System** using:

- ✅ **MVC Architecture** for clean code organization
- ✅ **5 Database Models** with proper relationships
- ✅ **3 User Roles** with granular permissions
- ✅ **48 API Endpoints** covering all functionality
- ✅ **JWT Authentication** for secure access
- ✅ **Role-Based Authorization** for access control
- ✅ **Input Validation** for data integrity
- ✅ **Error Handling** for robustness
- ✅ **Security Best Practices** throughout

The system supports complete patient journey from registration → appointment → consultation → payment, with proper role separation between Admin, Doctors, and Secretaries.

---

**Last Updated:** November 9, 2025  
**Version:** 1.0.0
