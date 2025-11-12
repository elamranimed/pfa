# Diagramme de Classes - Système de Gestion de Cabinet Médical

```mermaid
classDiagram
    %% Énumérations
    class RoleEnum {
        <<enumeration>>
        Admin
        Médecin
        Secrétaire
    }

    class GenderEnum {
        <<enumeration>>
        Homme
        Femme
        Autre
    }

    class DayEnum {
        <<enumeration>>
        Lundi
        Mardi
        Mercredi
        Jeudi
        Vendredi
        Samedi
        Dimanche
    }

    class BloodGroupEnum {
        <<enumeration>>
        A+
        A-
        B+
        B-
        AB+
        AB-
        O+
        O-
    }

    class AppointmentStatusEnum {
        <<enumeration>>
        Programmé
        Confirmé
        En_cours
        Terminé
        Annulé
        Absent
    }

    class AppointmentTypeEnum {
        <<enumeration>>
        Consultation
        Contrôle
        Urgence
        Autre
    }

    class PaymentMethodEnum {
        <<enumeration>>
        Espèces
        Carte_bancaire
        Chèque
        Virement
        Autre
    }

    class PaymentStatusEnum {
        <<enumeration>>
        Payé
        Annulé
        Remboursé
    }

    class LabTestStatusEnum {
        <<enumeration>>
        Demandé
        En_cours
        Terminé
    }

    %% Classes principales
    class User {
        -ObjectId _id
        -String firstName
        -String lastName
        -String email
        -String password
        -RoleEnum role
        -String phone
        -String specialization
        -Schedule[] schedule
        -Boolean isActive
        -String resetPasswordToken
        -Date resetPasswordExpire
        -Date lastLogin
        -ObjectId createdBy
        -Date createdAt
        -Date updatedAt
        +comparePassword(candidatePassword) Boolean
        +generateResetPasswordToken() String
    }

    class Schedule {
        -DayEnum day
        -String startTime
        -String endTime
    }

    class Patient {
        -ObjectId _id
        -String firstName
        -String lastName
        -Date dateOfBirth
        -GenderEnum gender
        -String phone
        -String email
        -Address address
        -String cin
        -BloodGroupEnum bloodGroup
        -String[] allergies
        -String[] chronicDiseases
        -EmergencyContact emergencyContact
        -String notes
        -Boolean isActive
        -ObjectId createdBy
        -ObjectId updatedBy
        -Date createdAt
        -Date updatedAt
        +age Int
    }

    class Address {
        -String street
        -String city
        -String postalCode
    }

    class EmergencyContact {
        -String name
        -String phone
        -String relationship
    }

    class Appointment {
        -ObjectId _id
        -ObjectId patient
        -ObjectId doctor
        -Date appointmentDate
        -String startTime
        -String endTime
        -Int duration
        -String reason
        -AppointmentStatusEnum status
        -AppointmentTypeEnum type
        -String notes
        -Boolean reminderSent
        -Date reminderSentAt
        -String cancelReason
        -ObjectId cancelledBy
        -Date cancelledAt
        -ObjectId createdBy
        -ObjectId updatedBy
        -Date createdAt
        -Date updatedAt
    }

    class Consultation {
        -ObjectId _id
        -ObjectId patient
        -ObjectId doctor
        -ObjectId appointment
        -Date consultationDate
        -String chiefComplaint
        -String[] symptoms
        -VitalSigns vitalSigns
        -String physicalExamination
        -String diagnosis
        -Prescription[] prescriptions
        -LabTest[] labTests
        -String treatment
        -Date followUpDate
        -String followUpInstructions
        -String notes
        -Attachment[] attachments
        -ObjectId createdBy
        -Date createdAt
        -Date updatedAt
    }

    class VitalSigns {
        -BloodPressure bloodPressure
        -Int heartRate
        -Float temperature
        -Float weight
        -Float height
        -Int oxygenSaturation
    }

    class BloodPressure {
        -Int systolic
        -Int diastolic
    }

    class Prescription {
        -String medication
        -String dosage
        -String frequency
        -String duration
        -String instructions
    }

    class LabTest {
        -String testName
        -LabTestStatusEnum status
        -String result
        -String notes
    }

    class Attachment {
        -String fileName
        -String fileUrl
        -String fileType
        -Date uploadedAt
    }

    class Payment {
        -ObjectId _id
        -ObjectId patient
        -ObjectId consultation
        -Float amount
        -Date paymentDate
        -PaymentMethodEnum paymentMethod
        -PaymentStatusEnum status
        -String transactionId
        -String description
        -String invoiceNumber
        -String notes
        -String refundReason
        -Date refundDate
        -ObjectId createdBy
        -ObjectId updatedBy
        -Date createdAt
        -Date updatedAt
    }

    class Settings {
        -ObjectId _id
        -String cabinetName
        -String address
        -String city
        -String country
        -String phone
        -String email
        -String website
        -String logo
        -ObjectId updatedBy
        -Date createdAt
        -Date updatedAt
        +getSettings()$ Settings
    }

    %% Relations entre classes

    %% User relations
    User "1" -- "0..*" Schedule : contient
    User --> RoleEnum : utilise
    User "1" -- "0..*" Patient : crée >
    User "1" -- "0..*" Appointment : crée >
    User "1" -- "0..*" Consultation : crée >
    User "1" -- "0..*" Payment : crée >
    User "1" -- "0..1" Settings : modifie >
    User "0..1" -- "0..*" User : crée >

    %% Patient relations
    Patient "1" *-- "1" Address : contient
    Patient "1" *-- "0..1" EmergencyContact : contient
    Patient --> GenderEnum : utilise
    Patient --> BloodGroupEnum : utilise
    Patient "1" -- "0..*" Appointment : a >
    Patient "1" -- "0..*" Consultation : a >
    Patient "1" -- "0..*" Payment : effectue >

    %% Appointment relations
    Appointment "0..1" -- "1" Patient : concerne >
    Appointment "0..1" -- "1" User : avec (docteur) >
    Appointment --> AppointmentStatusEnum : utilise
    Appointment --> AppointmentTypeEnum : utilise
    Appointment "1" -- "0..1" Consultation : génère >
    Appointment "0..1" -- "0..1" User : annulé par >

    %% Consultation relations
    Consultation "0..1" -- "1" Patient : concerne >
    Consultation "0..1" -- "1" User : réalisée par (docteur) >
    Consultation "0..1" -- "0..1" Appointment : liée à >
    Consultation "1" *-- "1" VitalSigns : contient
    Consultation "1" *-- "0..*" Prescription : contient
    Consultation "1" *-- "0..*" LabTest : contient
    Consultation "1" *-- "0..*" Attachment : contient
    Consultation "1" -- "0..1" Payment : génère >

    %% VitalSigns relations
    VitalSigns "1" *-- "0..1" BloodPressure : contient

    %% LabTest relations
    LabTest --> LabTestStatusEnum : utilise

    %% Payment relations
    Payment "0..1" -- "1" Patient : par >
    Payment "0..1" -- "0..1" Consultation : pour >
    Payment --> PaymentMethodEnum : utilise
    Payment --> PaymentStatusEnum : utilise

    %% Schedule relations
    Schedule --> DayEnum : utilise
```

## Légende des Relations

### Types de Relations
- **Association simple (--) :** Relation entre deux classes
- **Composition (*--) :** L'objet contenu ne peut exister sans le conteneur
- **Agrégation (o--) :** L'objet contenu peut exister indépendamment
- **Utilise (-->) :** La classe utilise une énumération

### Multiplicités
- **1 :** Exactement un
- **0..1 :** Zéro ou un (optionnel)
- **0..*  :** Zéro ou plusieurs
- **1..* :** Un ou plusieurs

### Direction des relations
- **>** : Indique la direction de la relation (qui référence qui)

## Description des Classes Principales

### User
Représente tous les utilisateurs du système (Admin, Médecin, Secrétaire). Gère l'authentification et les autorisations.

### Patient
Stocke les informations démographiques et médicales des patients.

### Appointment
Gère les rendez-vous entre patients et médecins avec suivi du statut.

### Consultation
Enregistre les consultations médicales complètes avec diagnostics, prescriptions et examens.

### Payment
Gère les paiements des consultations avec génération automatique de numéros de facture.

### Settings
Configuration globale du cabinet (singleton - une seule instance).

## Énumérations

Toutes les énumérations sont définies pour garantir l'intégrité des données et faciliter la validation côté backend et frontend.
