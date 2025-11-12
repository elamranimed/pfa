import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../models/User.js";
import Patient from "../models/Patient.js";
import connectDB from "../config/database.js";

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Patient.deleteMany();

    console.log("Existing data cleared...");

    const admin = await User.create({
      firstName: "Admin",
      lastName: "System",
      email: "admin@cabinet.com",
      password: "admin123456",
      role: "Admin",
      phone: "0612345678",
    });

    const doctor = await User.create({
      firstName: "Dr. Mohammed",
      lastName: "Benali",
      email: "doctor@cabinet.com",
      password: "doctor123456",
      role: "Médecin",
      phone: "0623456789",
      specialization: "Médecine Générale",
      schedule: [
        { day: "Lundi", startTime: "09:00", endTime: "17:00" },
        { day: "Mardi", startTime: "09:00", endTime: "17:00" },
        { day: "Mercredi", startTime: "09:00", endTime: "17:00" },
        { day: "Jeudi", startTime: "09:00", endTime: "17:00" },
        { day: "Vendredi", startTime: "09:00", endTime: "13:00" },
      ],
      createdBy: admin._id,
    });

    const secretary = await User.create({
      firstName: "Fatima",
      lastName: "Zahra",
      email: "secretary@cabinet.com",
      password: "secretary123456",
      role: "Secrétaire",
      phone: "0634567890",
      createdBy: admin._id,
    });

    const patient1 = await Patient.create({
      firstName: "Ahmed",
      lastName: "Alami",
      dateOfBirth: new Date("1985-03-15"),
      gender: "Homme",
      phone: "0645678901",
      email: "ahmed.alami@email.com",
      address: {
        street: "123 Rue Mohamed V",
        city: "Casablanca",
        postalCode: "20000",
      },
      cin: "AB123456",
      bloodGroup: "A+",
      allergies: ["Pénicilline"],
      chronicDiseases: [],
      emergencyContact: {
        name: "Sara Alami",
        phone: "0656789012",
        relationship: "Épouse",
      },
      createdBy: secretary._id,
    });

    const patient2 = await Patient.create({
      firstName: "Nadia",
      lastName: "Idrissi",
      dateOfBirth: new Date("1992-07-22"),
      gender: "Femme",
      phone: "0667890123",
      email: "nadia.idrissi@email.com",
      address: {
        street: "45 Avenue Hassan II",
        city: "Rabat",
        postalCode: "10000",
      },
      cin: "CD789012",
      bloodGroup: "O+",
      allergies: [],
      chronicDiseases: ["Diabète Type 2"],
      emergencyContact: {
        name: "Karim Idrissi",
        phone: "0678901234",
        relationship: "Frère",
      },
      createdBy: secretary._id,
    });

    console.log("✅ Seed data created successfully!");
    console.log("\n📋 Test Accounts:");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("👨‍💼 Admin:");
    console.log("   Email: admin@cabinet.com");
    console.log("   Password: admin123456");
    console.log("\n👨‍⚕️ Médecin:");
    console.log("   Email: doctor@cabinet.com");
    console.log("   Password: doctor123456");
    console.log("\n👩‍💼 Secrétaire:");
    console.log("   Email: secretary@cabinet.com");
    console.log("   Password: secretary123456");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding data:", error);
    process.exit(1);
  }
};

seedData();
