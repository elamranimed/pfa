import Patient from "../models/Patient.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// POST /api/patients - Create new patient
export const createPatient = asyncHandler(async (req, res) => {
  const patientData = {
    ...req.body,
    createdBy: req.user._id,
  };

  const patient = await Patient.create(patientData);

  res.status(201).json({
    success: true,
    message: "Patient créé avec succès",
    data: { patient },
  });
});

// GET /api/patients - Get all patients with pagination and filters
export const getPatients = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const query = { isActive: true };

  if (req.query.search) {
    query.$or = [
      { firstName: { $regex: req.query.search, $options: "i" } },
      { lastName: { $regex: req.query.search, $options: "i" } },
      { cin: { $regex: req.query.search, $options: "i" } },
    ];
  }

  if (req.query.gender) {
    query.gender = req.query.gender;
  }

  const patients = await Patient.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate("createdBy", "firstName lastName");

  const total = await Patient.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      patients,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// GET /api/patients/:id - Get single patient
export const getPatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id)
    .populate("createdBy", "firstName lastName")
    .populate("updatedBy", "firstName lastName");

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  res.status(200).json({
    success: true,
    data: { patient },
  });
});

// PUT /api/patients/:id - Update patient
export const updatePatient = asyncHandler(async (req, res) => {
  let patient = await Patient.findById(req.params.id);

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user._id,
  };

  patient = await Patient.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    message: "Patient mis à jour avec succès",
    data: { patient },
  });
});

// DELETE /api/patients/:id - Soft delete patient
export const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  patient.isActive = false;
  patient.updatedBy = req.user._id;
  await patient.save();

  res.status(200).json({
    success: true,
    message: "Patient supprimé avec succès",
  });
});

// GET /api/patients/:id/history - Get patient medical history
export const getPatientHistory = asyncHandler(async (req, res) => {
  const patient = await Patient.findById(req.params.id);

  if (!patient) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  const Consultation = (await import("../models/Consultation.js")).default;
  const Appointment = (await import("../models/Appointment.js")).default;

  const consultations = await Consultation.find({ patient: req.params.id })
    .sort({ consultationDate: -1 })
    .populate("doctor", "firstName lastName specialization");

  const appointments = await Appointment.find({ patient: req.params.id })
    .sort({ appointmentDate: -1 })
    .populate("doctor", "firstName lastName specialization");

  res.status(200).json({
    success: true,
    data: {
      patient,
      consultations,
      appointments,
    },
  });
});

// GET /api/patients/stats - Get patient statistics
export const getPatientStats = asyncHandler(async (req, res) => {
  const totalPatients = await Patient.countDocuments({ isActive: true });

  const genderDistribution = await Patient.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$gender", count: { $count: {} } } },
  ]);

  const ageRanges = await Patient.aggregate([
    { $match: { isActive: true } },
    {
      $project: {
        age: {
          $divide: [
            { $subtract: [new Date(), "$dateOfBirth"] },
            365 * 24 * 60 * 60 * 1000,
          ],
        },
      },
    },
    {
      $bucket: {
        groupBy: "$age",
        boundaries: [0, 18, 35, 50, 65, 120],
        default: "Other",
        output: { count: { $sum: 1 } },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalPatients,
      genderDistribution,
      ageRanges,
    },
  });
});
