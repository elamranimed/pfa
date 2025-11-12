import Consultation from "../models/Consultation.js";
import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// POST /api/consultations - Create new consultation
export const createConsultation = asyncHandler(async (req, res) => {
  const { patient, appointment } = req.body;

  const patientExists = await Patient.findById(patient);
  if (!patientExists) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  if (appointment) {
    const appointmentExists = await Appointment.findById(appointment);
    if (!appointmentExists) {
      return res.status(404).json({
        success: false,
        message: "Rendez-vous non trouvé",
      });
    }

    if (
      appointmentExists.status !== "En cours" &&
      appointmentExists.status !== "Confirmé"
    ) {
      appointmentExists.status = "En cours";
      await appointmentExists.save();
    }
  }

  const consultationData = {
    ...req.body,
    doctor: req.user._id,
    createdBy: req.user._id,
  };

  const consultation = await Consultation.create(consultationData);

  await consultation.populate([
    { path: "patient", select: "firstName lastName dateOfBirth gender" },
    { path: "doctor", select: "firstName lastName specialization" },
  ]);

  if (appointment) {
    await Appointment.findByIdAndUpdate(appointment, { status: "Terminé" });
  }

  res.status(201).json({
    success: true,
    message: "Consultation créée avec succès",
    data: { consultation },
  });
});

// GET /api/consultations - Get all consultations with filters
export const getConsultations = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const query = {};

  if (req.query.patient) {
    query.patient = req.query.patient;
  }

  if (req.query.doctor) {
    query.doctor = req.query.doctor;
  }

  if (req.user.role === "Médecin") {
    query.doctor = req.user._id;
  }

  if (req.query.startDate && req.query.endDate) {
    query.consultationDate = {
      $gte: new Date(req.query.startDate),
      $lte: new Date(req.query.endDate),
    };
  }

  const consultations = await Consultation.find(query)
    .sort({ consultationDate: -1 })
    .skip(skip)
    .limit(limit)
    .populate("patient", "firstName lastName dateOfBirth gender")
    .populate("doctor", "firstName lastName specialization");

  const total = await Consultation.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      consultations,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// GET /api/consultations/:id - Get single consultation
export const getConsultation = asyncHandler(async (req, res) => {
  const consultation = await Consultation.findById(req.params.id)
    .populate(
      "patient",
      "firstName lastName dateOfBirth gender phone email allergies chronicDiseases"
    )
    .populate("doctor", "firstName lastName specialization")
    .populate("appointment");

  if (!consultation) {
    return res.status(404).json({
      success: false,
      message: "Consultation non trouvée",
    });
  }

  if (
    req.user.role === "Médecin" &&
    consultation.doctor._id.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      message: "Vous n'avez pas accès à cette consultation",
    });
  }

  res.status(200).json({
    success: true,
    data: { consultation },
  });
});

// PUT /api/consultations/:id - Update consultation
export const updateConsultation = asyncHandler(async (req, res) => {
  let consultation = await Consultation.findById(req.params.id);

  if (!consultation) {
    return res.status(404).json({
      success: false,
      message: "Consultation non trouvée",
    });
  }

  if (
    req.user.role === "Médecin" &&
    consultation.doctor.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      message: "Vous ne pouvez modifier que vos propres consultations",
    });
  }

  consultation = await Consultation.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("patient doctor");

  res.status(200).json({
    success: true,
    message: "Consultation mise à jour avec succès",
    data: { consultation },
  });
});

// DELETE /api/consultations/:id - Delete consultation
export const deleteConsultation = asyncHandler(async (req, res) => {
  const consultation = await Consultation.findById(req.params.id);

  if (!consultation) {
    return res.status(404).json({
      success: false,
      message: "Consultation non trouvée",
    });
  }

  if (
    req.user.role !== "Admin" &&
    consultation.doctor.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({
      success: false,
      message: "Non autorisé à supprimer cette consultation",
    });
  }

  await Consultation.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: "Consultation supprimée avec succès",
  });
});

// GET /api/consultations/patient/:patientId/history - Get patient consultation history
export const getPatientConsultationHistory = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  const patient = await Patient.findById(patientId);
  if (!patient) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  const consultations = await Consultation.find({ patient: patientId })
    .sort({ consultationDate: -1 })
    .populate("doctor", "firstName lastName specialization");

  res.status(200).json({
    success: true,
    data: {
      patient: {
        id: patient._id,
        firstName: patient.firstName,
        lastName: patient.lastName,
        dateOfBirth: patient.dateOfBirth,
        allergies: patient.allergies,
        chronicDiseases: patient.chronicDiseases,
      },
      consultations,
    },
  });
});

// GET /api/consultations/stats - Get consultation statistics
export const getConsultationStats = asyncHandler(async (req, res) => {
  const query = req.user.role === "Médecin" ? { doctor: req.user._id } : {};

  const totalConsultations = await Consultation.countDocuments(query);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayQuery = { ...query, consultationDate: { $gte: today } };
  const todayConsultations = await Consultation.countDocuments(todayQuery);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthQuery = { ...query, consultationDate: { $gte: startOfMonth } };
  const monthConsultations = await Consultation.countDocuments(monthQuery);

  res.status(200).json({
    success: true,
    data: {
      totalConsultations,
      todayConsultations,
      monthConsultations,
    },
  });
});
