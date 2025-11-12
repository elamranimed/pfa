import Patient from "../models/Patient.js";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// GET /api/search - Global search endpoint
export const globalSearch = asyncHandler(async (req, res) => {
  const { query, type } = req.query;

  if (!query || query.length < 2) {
    return res.status(400).json({
      success: false,
      message: "La recherche doit contenir au moins 2 caractères",
    });
  }

  const searchRegex = { $regex: query, $options: "i" };
  const results = {};

  if (!type || type === "patients") {
    results.patients = await Patient.find({
      isActive: true,
      $or: [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { cin: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
      ],
    })
      .select("firstName lastName dateOfBirth phone email cin")
      .limit(10);
  }

  if (
    (!type || type === "doctors") &&
    ["Admin", "Secrétaire"].includes(req.user.role)
  ) {
    results.doctors = await User.find({
      role: "Médecin",
      isActive: true,
      $or: [
        { firstName: searchRegex },
        { lastName: searchRegex },
        { specialization: searchRegex },
        { phone: searchRegex },
        { email: searchRegex },
      ],
    })
      .select("firstName lastName specialization phone email")
      .limit(10);
  }

  if (!type || type === "appointments") {
    const appointmentQuery = {
      status: { $ne: "Annulé" },
    };

    if (req.user.role === "Médecin") {
      appointmentQuery.doctor = req.user._id;
    }

    const patients = await Patient.find({
      $or: [{ firstName: searchRegex }, { lastName: searchRegex }],
    }).select("_id");

    const patientIds = patients.map((p) => p._id);

    if (patientIds.length > 0) {
      appointmentQuery.patient = { $in: patientIds };
    }

    results.appointments = await Appointment.find(appointmentQuery)
      .populate("patient", "firstName lastName")
      .populate("doctor", "firstName lastName")
      .sort({ appointmentDate: -1 })
      .limit(10);
  }

  res.status(200).json({
    success: true,
    data: results,
  });
});

// GET /api/search/patients - Search patients specifically
export const searchPatients = asyncHandler(async (req, res) => {
  const { query } = req.query;

  if (!query || query.length < 2) {
    return res.status(400).json({
      success: false,
      message: "La recherche doit contenir au moins 2 caractères",
    });
  }

  const searchRegex = { $regex: query, $options: "i" };

  const patients = await Patient.find({
    isActive: true,
    $or: [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { cin: searchRegex },
      { phone: searchRegex },
      { email: searchRegex },
    ],
  })
    .select("firstName lastName dateOfBirth phone email cin gender")
    .limit(20);

  res.status(200).json({
    success: true,
    data: { patients },
  });
});

// GET /api/search/doctors - Search doctors specifically
export const searchDoctors = asyncHandler(async (req, res) => {
  const { query } = req.query;

  if (!query || query.length < 2) {
    return res.status(400).json({
      success: false,
      message: "La recherche doit contenir au moins 2 caractères",
    });
  }

  const searchRegex = { $regex: query, $options: "i" };

  const doctors = await User.find({
    role: "Médecin",
    isActive: true,
    $or: [
      { firstName: searchRegex },
      { lastName: searchRegex },
      { specialization: searchRegex },
      { phone: searchRegex },
      { email: searchRegex },
    ],
  })
    .select("firstName lastName specialization phone email schedule")
    .limit(20);

  res.status(200).json({
    success: true,
    data: { doctors },
  });
});
