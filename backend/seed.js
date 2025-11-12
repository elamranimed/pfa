import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import User from "./models/User.js";
import Patient from "./models/Patient.js";
import Appointment from "./models/Appointment.js";
import Consultation from "./models/Consultation.js";
import Payment from "./models/Payment.js";

dotenv.config();

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("MongoDB Connected...");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    process.exit(1);
  }
};

// Seed data
const seedDatabase = async () => {
  try {
    console.log("🗑️  Clearing existing data...");
    await User.deleteMany({});
    await Patient.deleteMany({});
    await Appointment.deleteMany({});
    await Consultation.deleteMany({});
    await Payment.deleteMany({});
    console.log("✅ Data cleared");

    // 1. Create Users (Admin, Doctors, Secretaries)
    console.log("👥 Creating users...");
    
    // Hash password before creating users
    const plainPassword = "plainPassword";
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);
    
    const usersData = [
      {
        firstName: "Mohamed",
        lastName: "EL AMRANI",
        email: "elamranimed84@gmail.com",
        password: hashedPassword,
        role: "Admin",
        phone: "0612345678",
        specialization: null,
        isActive: true,
      },
      {
        firstName: "Ahmed",
        lastName: "Bennani",
        email: "admin@cabinet.com",
        password: hashedPassword,
        role: "Admin",
        phone: "0612345679",
        specialization: null,
        isActive: true,
      },
      {
        firstName: "Fatima",
        lastName: "Alami",
        email: "dr.alami@cabinet.com",
        password: hashedPassword,
        role: "Médecin",
        phone: "0623456789",
        specialization: "Cardiologie",
        isActive: true,
      },
      {
        firstName: "Mohammed",
        lastName: "Idrissi",
        email: "dr.idrissi@cabinet.com",
        password: hashedPassword,
        role: "Médecin",
        phone: "0634567890",
        specialization: "Pédiatrie",
        isActive: true,
      },
      {
        firstName: "Zineb",
        lastName: "Tazi",
        email: "dr.tazi@cabinet.com",
        password: hashedPassword,
        role: "Médecin",
        phone: "0645678901",
        specialization: "Dermatologie",
        isActive: true,
      },
      {
        firstName: "Samira",
        lastName: "Bennis",
        email: "secretaire1@cabinet.com",
        password: hashedPassword,
        role: "Secrétaire",
        phone: "0656789012",
        specialization: null,
        isActive: true,
      },
      {
        firstName: "Laila",
        lastName: "Chraibi",
        email: "secretaire2@cabinet.com",
        password: hashedPassword,
        role: "Secrétaire",
        phone: "0667890123",
        specialization: null,
        isActive: true,
      },
    ];
    
    const users = await User.insertMany(usersData);

    const [admin, doctor1, doctor2, doctor3, secretary1, secretary2] = users;
    console.log(`✅ Created ${users.length} users`);

    // 2. Create Patients
    console.log("🏥 Creating patients...");
    const patients = await Patient.create([
      {
        firstName: "Youssef",
        lastName: "Mansouri",
        cin: "AB123456",
        dateOfBirth: new Date("1985-03-15"),
        gender: "Homme",
        phone: "0678901234",
        email: "youssef.mansouri@email.com",
        address: "123 Rue Mohammed V, Casablanca",
        bloodGroup: "O+",
        allergies: ["Pénicilline"],
        chronicDiseases: ["Hypertension"],
        emergencyContact: {
          name: "Amina Mansouri",
          relationship: "Épouse",
          phone: "0689012345",
        },
        isActive: true,
        createdBy: secretary1._id,
      },
      {
        firstName: "Malika",
        lastName: "Benjelloun",
        cin: "CD234567",
        dateOfBirth: new Date("1990-07-22"),
        gender: "Femme",
        phone: "0690123456",
        email: "malika.b@email.com",
        address: "45 Avenue Hassan II, Rabat",
        bloodGroup: "A+",
        allergies: [],
        chronicDiseases: [],
        emergencyContact: {
          name: "Hassan Benjelloun",
          relationship: "Frère",
          phone: "0601234567",
        },
        isActive: true,
        createdBy: secretary1._id,
      },
      {
        firstName: "Karim",
        lastName: "El Fassi",
        cin: "EF345678",
        dateOfBirth: new Date("1978-11-08"),
        gender: "Homme",
        phone: "0612345670",
        email: "karim.elfassi@email.com",
        address: "78 Boulevard Zerktouni, Marrakech",
        bloodGroup: "B+",
        allergies: ["Aspirine"],
        chronicDiseases: ["Diabète Type 2"],
        emergencyContact: {
          name: "Sara El Fassi",
          relationship: "Épouse",
          phone: "0623456781",
        },
        isActive: true,
        createdBy: secretary2._id,
      },
      {
        firstName: "Nadia",
        lastName: "Alaoui",
        cin: "GH456789",
        dateOfBirth: new Date("1995-02-14"),
        gender: "Femme",
        phone: "0634567891",
        email: "nadia.alaoui@email.com",
        address: "12 Rue Allal Ben Abdellah, Fès",
        bloodGroup: "AB+",
        allergies: [],
        chronicDiseases: [],
        emergencyContact: {
          name: "Omar Alaoui",
          relationship: "Père",
          phone: "0645678902",
        },
        isActive: true,
        createdBy: secretary2._id,
      },
      {
        firstName: "Rachid",
        lastName: "Zahiri",
        cin: "IJ567890",
        dateOfBirth: new Date("1982-09-30"),
        gender: "Homme",
        phone: "0656789023",
        email: "rachid.zahiri@email.com",
        address: "34 Rue de la Liberté, Tanger",
        bloodGroup: "O-",
        allergies: ["Iode"],
        chronicDiseases: ["Asthme"],
        emergencyContact: {
          name: "Meriem Zahiri",
          relationship: "Épouse",
          phone: "0667890134",
        },
        isActive: true,
        createdBy: secretary1._id,
      },
      {
        firstName: "Sophia",
        lastName: "Bennani",
        cin: "KL678901",
        dateOfBirth: new Date("2015-05-20"),
        gender: "Femme",
        phone: "0678901245",
        email: "contact.bennani@email.com",
        address: "56 Avenue des FAR, Casablanca",
        bloodGroup: "A-",
        allergies: [],
        chronicDiseases: [],
        emergencyContact: {
          name: "Yasmine Bennani",
          relationship: "Mère",
          phone: "0689012356",
        },
        isActive: true,
        createdBy: secretary1._id,
      },
      {
        firstName: "Hicham",
        lastName: "Raji",
        cin: "MN789012",
        dateOfBirth: new Date("1988-12-05"),
        gender: "Homme",
        phone: "0690123467",
        email: "hicham.raji@email.com",
        address: "89 Rue Abdelmoumen, Agadir",
        bloodGroup: "B-",
        allergies: [],
        chronicDiseases: [],
        emergencyContact: {
          name: "Salma Raji",
          relationship: "Sœur",
          phone: "0601234578",
        },
        isActive: true,
        createdBy: secretary2._id,
      },
      {
        firstName: "Imane",
        lastName: "Kabbaj",
        cin: "OP890123",
        dateOfBirth: new Date("1992-04-18"),
        gender: "Femme",
        phone: "0612345681",
        email: "imane.kabbaj@email.com",
        address: "23 Rue Ibn Batouta, Meknès",
        bloodGroup: "AB-",
        allergies: ["Latex"],
        chronicDiseases: [],
        emergencyContact: {
          name: "Mehdi Kabbaj",
          relationship: "Frère",
          phone: "0623456792",
        },
        isActive: true,
        createdBy: secretary1._id,
      },
    ]);
    console.log(`✅ Created ${patients.length} patients`);

    // 3. Create Appointments (mix of past, today, and future)
    console.log("📅 Creating appointments...");
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    const twoDaysAgo = new Date(today);
    twoDaysAgo.setDate(twoDaysAgo.getDate() - 2);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    const appointmentsData = [
      // Today's appointments
      {
        patient: patients[0]._id,
        doctor: doctor1._id,
        appointmentDate: today,
        startTime: "09:00",
        endTime: "09:30",
        reason: "Consultation de suivi - Hypertension",
        status: "Confirmé",
        notes: "Patient régulier",
        createdBy: secretary1._id,
      },
      {
        patient: patients[1]._id,
        doctor: doctor2._id,
        appointmentDate: today,
        startTime: "10:00",
        endTime: "10:30",
        reason: "Consultation générale",
        status: "Confirmé",
        notes: "",
        createdBy: secretary1._id,
      },
      {
        patient: patients[2]._id,
        doctor: doctor1._id,
        appointmentDate: today,
        startTime: "11:00",
        endTime: "11:30",
        reason: "Contrôle diabète",
        status: "Confirmé",
        notes: "Apporter les résultats d'analyses",
        createdBy: secretary2._id,
      },
      {
        patient: patients[3]._id,
        doctor: doctor3._id,
        appointmentDate: today,
        startTime: "14:00",
        endTime: "14:30",
        reason: "Problème de peau - Eczéma",
        status: "Programmé",
        notes: "",
        createdBy: secretary1._id,
      },
      // Yesterday's appointments (completed)
      {
        patient: patients[4]._id,
        doctor: doctor1._id,
        appointmentDate: yesterday,
        startTime: "09:00",
        endTime: "09:30",
        reason: "Crise d'asthme",
        status: "Terminé",
        notes: "Patient traité",
        createdBy: secretary1._id,
      },
      {
        patient: patients[5]._id,
        doctor: doctor2._id,
        appointmentDate: yesterday,
        startTime: "10:30",
        endTime: "11:00",
        reason: "Vaccination",
        status: "Terminé",
        notes: "Vaccin administré",
        createdBy: secretary1._id,
      },
      // Two days ago
      {
        patient: patients[6]._id,
        doctor: doctor3._id,
        appointmentDate: twoDaysAgo,
        startTime: "15:00",
        endTime: "15:30",
        reason: "Consultation dermatologique",
        status: "Terminé",
        notes: "",
        createdBy: secretary2._id,
      },
      // Tomorrow's appointments
      {
        patient: patients[7]._id,
        doctor: doctor1._id,
        appointmentDate: tomorrow,
        startTime: "09:30",
        endTime: "10:00",
        reason: "Première consultation",
        status: "Confirmé",
        notes: "Nouveau patient",
        createdBy: secretary1._id,
      },
      {
        patient: patients[0]._id,
        doctor: doctor2._id,
        appointmentDate: tomorrow,
        startTime: "11:00",
        endTime: "11:30",
        reason: "Examen de routine",
        status: "Programmé",
        notes: "",
        createdBy: secretary2._id,
      },
      // Next week
      {
        patient: patients[3]._id,
        doctor: doctor1._id,
        appointmentDate: nextWeek,
        startTime: "14:00",
        endTime: "14:30",
        reason: "Consultation de contrôle",
        status: "Programmé",
        notes: "",
        createdBy: secretary1._id,
      },
      // Cancelled appointment
      {
        patient: patients[2]._id,
        doctor: doctor3._id,
        appointmentDate: tomorrow,
        startTime: "16:00",
        endTime: "16:30",
        reason: "Consultation annulée par patient",
        status: "Annulé",
        notes: "Patient indisponible",
        createdBy: secretary2._id,
      },
    ];

    // Insert appointments without validation to allow past dates for testing
    const appointments = [];
    for (const appointmentData of appointmentsData) {
      const appointment = new Appointment(appointmentData);
      await appointment.save({ validateBeforeSave: false });
      appointments.push(appointment);
    }
    console.log(`✅ Created ${appointments.length} appointments`);

    // 4. Create Consultations (for completed appointments)
    console.log("📋 Creating consultations...");
    const consultations = await Consultation.create([
      {
        patient: patients[4]._id,
        doctor: doctor1._id,
        appointment: appointments[4]._id,
        consultationDate: yesterday,
        chiefComplaint: "Crise d'asthme sévère",
        symptoms: ["Difficulté respiratoire", "Sifflements", "Toux"],
        diagnosis: "Exacerbation d'asthme",
        physicalExamination: "Sifflements bilatéraux à l'auscultation",
        vitalSigns: {
          bloodPressure: { systolic: 130, diastolic: 85 },
          heartRate: 95,
          temperature: 37.2,
          weight: 75,
          height: 175,
          oxygenSaturation: 92,
        },
        prescriptions: [
          {
            medication: "Ventoline",
            dosage: "100 mcg",
            frequency: "2 bouffées 3 fois par jour",
            duration: "7 jours",
          },
          {
            medication: "Cortisone",
            dosage: "20 mg",
            frequency: "1 comprimé matin",
            duration: "5 jours",
          },
        ],
        treatmentPlan: "Traitement par bronchodilatateurs et corticoïdes",
        followUpInstructions: "Revoir dans 1 semaine si pas d'amélioration",
        notes: "Patient bien répondu au traitement",
        createdBy: doctor1._id,
      },
      {
        patient: patients[5]._id,
        doctor: doctor2._id,
        appointment: appointments[5]._id,
        consultationDate: yesterday,
        chiefComplaint: "Vaccination de routine",
        symptoms: [],
        diagnosis: "Vaccination pédiatrique",
        physicalExamination: "Examen physique normal",
        vitalSigns: {
          bloodPressure: { systolic: 90, diastolic: 60 },
          heartRate: 80,
          temperature: 36.8,
          weight: 22,
          height: 115,
        },
        prescriptions: [],
        treatmentPlan: "Vaccination effectuée",
        followUpInstructions: "Prochain rappel dans 6 mois",
        notes: "Vaccination bien tolérée",
        createdBy: doctor2._id,
      },
      {
        patient: patients[6]._id,
        doctor: doctor3._id,
        appointment: appointments[6]._id,
        consultationDate: twoDaysAgo,
        chiefComplaint: "Éruption cutanée",
        symptoms: ["Rougeurs", "Démangeaisons", "Peau sèche"],
        diagnosis: "Dermatite atopique",
        physicalExamination: "Lésions eczémateuses sur les bras",
        vitalSigns: {
          bloodPressure: { systolic: 120, diastolic: 80 },
          heartRate: 72,
          temperature: 36.7,
          weight: 70,
          height: 172,
        },
        prescriptions: [
          {
            medication: "Crème hydratante",
            dosage: "Application locale",
            frequency: "2 fois par jour",
            duration: "14 jours",
          },
          {
            medication: "Antihistaminique",
            dosage: "10 mg",
            frequency: "1 comprimé le soir",
            duration: "10 jours",
          },
        ],
        treatmentPlan: "Traitement local et antihistaminiques",
        followUpInstructions: "Revoir dans 2 semaines",
        notes: "Éviter les savons agressifs",
        createdBy: doctor3._id,
      },
      {
        patient: patients[0]._id,
        doctor: doctor1._id,
        appointment: null,
        consultationDate: twoDaysAgo,
        chiefComplaint: "Contrôle hypertension",
        symptoms: ["Maux de tête occasionnels"],
        diagnosis: "Hypertension contrôlée",
        physicalExamination: "État général satisfaisant",
        vitalSigns: {
          bloodPressure: { systolic: 135, diastolic: 88 },
          heartRate: 78,
          temperature: 36.9,
          weight: 82,
          height: 178,
        },
        prescriptions: [
          {
            medication: "Amlodipine",
            dosage: "5 mg",
            frequency: "1 comprimé matin",
            duration: "30 jours",
          },
        ],
        treatmentPlan: "Continuer traitement antihypertenseur",
        followUpInstructions: "Contrôle dans 1 mois",
        notes: "Tension bien contrôlée",
        createdBy: doctor1._id,
      },
      {
        patient: patients[2]._id,
        doctor: doctor1._id,
        appointment: null,
        consultationDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        chiefComplaint: "Suivi diabète",
        symptoms: ["Fatigue", "Soif"],
        diagnosis: "Diabète Type 2 - Déséquilibré",
        physicalExamination: "Poids stable, pas de complications visibles",
        vitalSigns: {
          bloodPressure: { systolic: 140, diastolic: 90 },
          heartRate: 76,
          temperature: 36.8,
          weight: 88,
          height: 175,
        },
        prescriptions: [
          {
            medication: "Metformine",
            dosage: "850 mg",
            frequency: "2 comprimés par jour",
            duration: "30 jours",
          },
          {
            medication: "Gliclazide",
            dosage: "30 mg",
            frequency: "1 comprimé matin",
            duration: "30 jours",
          },
        ],
        treatmentPlan: "Ajustement traitement antidiabétique",
        followUpInstructions:
          "Glycémie à jeun hebdomadaire, revoir dans 15 jours",
        notes: "Importance du régime alimentaire rappelée",
        createdBy: doctor1._id,
      },
    ]);
    console.log(`✅ Created ${consultations.length} consultations`);

    // 5. Create Payments
    console.log("💰 Creating payments...");
    const paymentsData = [
      {
        patient: patients[4]._id,
        consultation: consultations[0]._id,
        amount: 300,
        paymentMethod: "Espèces",
        status: "Payé",
        paymentDate: yesterday,
        notes: "Paiement complet",
        createdBy: secretary1._id,
      },
      {
        patient: patients[5]._id,
        consultation: consultations[1]._id,
        amount: 200,
        paymentMethod: "Carte bancaire",
        status: "Payé",
        paymentDate: yesterday,
        notes: "Vaccination",
        createdBy: secretary1._id,
      },
      {
        patient: patients[6]._id,
        consultation: consultations[2]._id,
        amount: 350,
        paymentMethod: "Espèces",
        status: "Payé",
        paymentDate: twoDaysAgo,
        notes: "",
        createdBy: secretary2._id,
      },
      {
        patient: patients[0]._id,
        consultation: consultations[3]._id,
        amount: 250,
        paymentMethod: "Chèque",
        status: "Payé",
        paymentDate: twoDaysAgo,
        notes: "Chèque n°123456",
        createdBy: secretary1._id,
      },
      {
        patient: patients[2]._id,
        consultation: consultations[4]._id,
        amount: 400,
        paymentMethod: "Espèces",
        status: "Payé",
        paymentDate: new Date(today.getTime() - 5 * 24 * 60 * 60 * 1000),
        notes: "Consultation + analyses",
        createdBy: secretary2._id,
      },
      {
        patient: patients[1]._id,
        consultation: null,
        amount: 300,
        paymentMethod: "Espèces",
        status: "Payé",
        paymentDate: today,
        notes: "Paiement différé",
        createdBy: secretary1._id,
      },
      {
        patient: patients[3]._id,
        consultation: null,
        amount: 250,
        paymentMethod: "Carte bancaire",
        status: "Payé",
        paymentDate: yesterday,
        notes: "Acompte de 150 DH versé - Reste 100 DH",
        createdBy: secretary2._id,
      },
    ];

    // Create payments one by one to avoid duplicate invoice numbers
    const payments = [];
    for (const paymentData of paymentsData) {
      const payment = await Payment.create(paymentData);
      payments.push(payment);
    }
    console.log(`✅ Created ${payments.length} payments`);

    console.log("\n✅ Database seeded successfully!");
    console.log("\n📊 Summary:");
    console.log(
      `   - Users: ${users.length} (1 Admin, 3 Doctors, 2 Secretaries)`
    );
    console.log(`   - Patients: ${patients.length}`);
    console.log(`   - Appointments: ${appointments.length}`);
    console.log(`   - Consultations: ${consultations.length}`);
    console.log(`   - Payments: ${payments.length}`);
    console.log("\n🔑 Login credentials:");
    console.log("   Admin: admin@cabinet.com / plainPassword");
    console.log("   Doctor 1: dr.alami@cabinet.com / plainPassword");
    console.log("   Doctor 2: dr.idrissi@cabinet.com / plainPassword");
    console.log("   Doctor 3: dr.tazi@cabinet.com / plainPassword");
    console.log("   Secretary 1: secretaire1@cabinet.com / plainPassword");
    console.log("   Secretary 2: secretaire2@cabinet.com / plainPassword");
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

// Run seed
const run = async () => {
  await connectDB();
  await seedDatabase();
  mongoose.connection.close();
  console.log("\n✅ Database connection closed");
  process.exit(0);
};

run();
