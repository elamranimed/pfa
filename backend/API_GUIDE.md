# 📖 API Testing Guide

## 🚀 Getting Started

### 1. Start MongoDB

Make sure MongoDB is running on your machine.

### 2. Seed the Database

```bash
npm run seed
```

This creates:

- 1 Admin user
- 1 Doctor user
- 1 Secretary user
- 2 Sample patients

### 3. Start the Server

```bash
npm run dev
```

Server runs on: `http://localhost:5000`

---

## 🔐 Authentication Flow

### Step 1: Login

```http
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "admin@cabinet.com",
  "password": "admin123456"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Connexion réussie",
  "data": {
    "user": { ... },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "..."
  }
}
```

### Step 2: Use Token in Headers

For all protected routes, add:

```
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## 📋 API Examples

### 👤 Patient Management

#### Create Patient (Admin/Secretary)

```http
POST http://localhost:5000/api/patients
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "firstName": "Youssef",
  "lastName": "Mahdi",
  "dateOfBirth": "1990-05-10",
  "gender": "Homme",
  "phone": "0612345678",
  "email": "youssef@email.com",
  "address": {
    "street": "12 Rue Principale",
    "city": "Marrakech",
    "postalCode": "40000"
  },
  "cin": "EE123456",
  "bloodGroup": "B+",
  "allergies": ["Aspirine"],
  "chronicDiseases": []
}
```

#### Get All Patients

```http
GET http://localhost:5000/api/patients?page=1&limit=10
Authorization: Bearer YOUR_TOKEN
```

#### Search Patients

```http
GET http://localhost:5000/api/patients?search=Ahmed
Authorization: Bearer YOUR_TOKEN
```

#### Get Patient Details

```http
GET http://localhost:5000/api/patients/PATIENT_ID
Authorization: Bearer YOUR_TOKEN
```

#### Update Patient

```http
PUT http://localhost:5000/api/patients/PATIENT_ID
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "phone": "0698765432",
  "email": "newemail@email.com"
}
```

---

### 📅 Appointment Management

#### Create Appointment (Admin/Secretary)

```http
POST http://localhost:5000/api/appointments
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "patient": "PATIENT_ID",
  "doctor": "DOCTOR_ID",
  "appointmentDate": "2025-11-15",
  "startTime": "10:00",
  "endTime": "10:30",
  "duration": 30,
  "reason": "Consultation de contrôle",
  "type": "Consultation"
}
```

#### Get Today's Appointments

```http
GET http://localhost:5000/api/appointments/today
Authorization: Bearer YOUR_TOKEN
```

#### Get Appointments by Date

```http
GET http://localhost:5000/api/appointments?date=2025-11-15
Authorization: Bearer YOUR_TOKEN
```

#### Get Doctor's Schedule

```http
GET http://localhost:5000/api/appointments/doctor/DOCTOR_ID/schedule?startDate=2025-11-01&endDate=2025-11-30
Authorization: Bearer YOUR_TOKEN
```

#### Cancel Appointment

```http
PUT http://localhost:5000/api/appointments/APPOINTMENT_ID/cancel
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "reason": "Patient annulé"
}
```

#### Send Reminder

```http
POST http://localhost:5000/api/appointments/APPOINTMENT_ID/send-reminder
Authorization: Bearer YOUR_TOKEN
```

---

### 🩺 Consultation Management

#### Create Consultation (Doctor only)

```http
POST http://localhost:5000/api/consultations
Authorization: Bearer DOCTOR_TOKEN
Content-Type: application/json

{
  "patient": "PATIENT_ID",
  "appointment": "APPOINTMENT_ID",
  "chiefComplaint": "Mal de tête persistant",
  "symptoms": ["Céphalées", "Fatigue"],
  "vitalSigns": {
    "bloodPressure": {
      "systolic": 120,
      "diastolic": 80
    },
    "heartRate": 75,
    "temperature": 37.2,
    "weight": 75,
    "height": 175
  },
  "physicalExamination": "Examen clinique normal",
  "diagnosis": "Céphalées de tension",
  "prescriptions": [
    {
      "medication": "Paracétamol 500mg",
      "dosage": "1 comprimé",
      "frequency": "3 fois par jour",
      "duration": "5 jours",
      "instructions": "Après les repas"
    }
  ],
  "treatment": "Repos et hydratation",
  "followUpDate": "2025-11-22",
  "notes": "Revoir le patient si les symptômes persistent"
}
```

#### Get Patient Consultation History

```http
GET http://localhost:5000/api/consultations/patient/PATIENT_ID/history
Authorization: Bearer YOUR_TOKEN
```

#### Get Consultations with Filters

```http
GET http://localhost:5000/api/consultations?startDate=2025-11-01&endDate=2025-11-30
Authorization: Bearer YOUR_TOKEN
```

---

### 💰 Payment Management

#### Record Payment (Admin/Secretary)

```http
POST http://localhost:5000/api/payments
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "patient": "PATIENT_ID",
  "consultation": "CONSULTATION_ID",
  "amount": 200,
  "paymentMethod": "Espèces",
  "description": "Consultation générale"
}
```

#### Get Payment Stats

```http
GET http://localhost:5000/api/payments/stats
Authorization: Bearer YOUR_TOKEN
```

#### Get Monthly Revenue

```http
GET http://localhost:5000/api/payments/revenue/monthly?year=2025
Authorization: Bearer YOUR_TOKEN
```

#### Get Patient Payment History

```http
GET http://localhost:5000/api/payments/patient/PATIENT_ID/history
Authorization: Bearer YOUR_TOKEN
```

---

### 📊 Dashboard

#### Get Dashboard Stats

```http
GET http://localhost:5000/api/dashboard/stats
Authorization: Bearer YOUR_TOKEN
```

#### Get Chart Data

```http
GET http://localhost:5000/api/dashboard/charts
Authorization: Bearer YOUR_TOKEN
```

#### Get Recent Activity

```http
GET http://localhost:5000/api/dashboard/recent-activity?limit=10
Authorization: Bearer YOUR_TOKEN
```

---

### 🔍 Search

#### Global Search

```http
GET http://localhost:5000/api/search?query=Ahmed
Authorization: Bearer YOUR_TOKEN
```

#### Search Patients Only

```http
GET http://localhost:5000/api/search/patients?query=Ahmed
Authorization: Bearer YOUR_TOKEN
```

#### Search Doctors

```http
GET http://localhost:5000/api/search/doctors?query=Benali
Authorization: Bearer YOUR_TOKEN
```

---

### 👥 User Management (Admin only)

#### Create User

```http
POST http://localhost:5000/api/auth/register
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json

{
  "firstName": "Hassan",
  "lastName": "Talbi",
  "email": "hassan@cabinet.com",
  "password": "password123456",
  "role": "Médecin",
  "phone": "0612345678",
  "specialization": "Cardiologie",
  "schedule": [
    { "day": "Lundi", "startTime": "14:00", "endTime": "18:00" }
  ]
}
```

#### Get All Users

```http
GET http://localhost:5000/api/users
Authorization: Bearer ADMIN_TOKEN
```

#### Get All Doctors

```http
GET http://localhost:5000/api/users/doctors
Authorization: Bearer YOUR_TOKEN
```

#### Toggle User Status

```http
PUT http://localhost:5000/api/users/USER_ID/toggle-status
Authorization: Bearer ADMIN_TOKEN
```

---

### 🔑 Password Management

#### Forgot Password

```http
POST http://localhost:5000/api/auth/forgot-password
Content-Type: application/json

{
  "email": "admin@cabinet.com"
}
```

#### Reset Password

```http
PUT http://localhost:5000/api/auth/reset-password/RESET_TOKEN
Content-Type: application/json

{
  "password": "newpassword123456"
}
```

#### Update Password

```http
PUT http://localhost:5000/api/auth/update-password
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "currentPassword": "oldpassword",
  "newPassword": "newpassword123456"
}
```

---

## 📝 Notes

### Date Formats

- Dates: `YYYY-MM-DD` (e.g., "2025-11-15")
- Times: `HH:MM` (e.g., "14:30")

### Status Values

- Appointments: `Programmé`, `Confirmé`, `En cours`, `Terminé`, `Annulé`, `Absent`
- Payments: `Payé`, `En attente`, `Annulé`, `Remboursé`

### Roles

- `Admin` - Full access
- `Médecin` - Medical operations
- `Secrétaire` - Administrative operations

### Pagination

Most list endpoints support:

- `?page=1` - Page number
- `?limit=10` - Items per page

### Filters

Many endpoints support filtering:

- `?status=Programmé`
- `?date=2025-11-15`
- `?search=Ahmed`
- `?startDate=2025-11-01&endDate=2025-11-30`

---

## 🧪 Testing Tools

Recommended tools for testing:

- **Postman** - Full-featured API testing
- **Thunder Client** - VS Code extension
- **Insomnia** - Alternative to Postman
- **cURL** - Command-line testing

---

## ❗ Common Errors

### 401 Unauthorized

- Token missing or invalid
- Token expired
- User account inactive

### 403 Forbidden

- User role doesn't have permission
- Trying to access another doctor's data

### 404 Not Found

- Invalid ID
- Resource deleted or doesn't exist

### 400 Bad Request

- Validation errors
- Missing required fields
- Invalid data format
