import Appointment from "../models/Appointment.js";
import Patient from "../models/Patient.js";
import User from "../models/User.js";
import { asyncHandler } from "../middleware/errorHandler.js";
import { sendAppointmentReminder } from "../utils/email.js";

// POST /api/appointments - Create new appointment
export const createAppointment = asyncHandler(async (req, res) => {
  const { patient, doctor, appointmentDate, startTime, endTime } = req.body;

  const patientExists = await Patient.findById(patient);
  if (!patientExists) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  const doctorExists = await User.findOne({ _id: doctor, role: "Médecin" });
  if (!doctorExists) {
    return res.status(404).json({
      success: false,
      message: "Médecin non trouvé",
    });
  }

  const conflictingAppointment = await Appointment.findOne({
    doctor,
    appointmentDate: new Date(appointmentDate),
    status: { $nin: ["Annulé", "Terminé"] },
    $or: [
      { startTime: { $lt: endTime, $gte: startTime } },
      { endTime: { $gt: startTime, $lte: endTime } },
      { startTime: { $lte: startTime }, endTime: { $gte: endTime } },
    ],
  });

  if (conflictingAppointment) {
    return res.status(400).json({
      success: false,
      message: "Ce créneau horaire est déjà réservé",
    });
  }

  const appointmentData = {
    ...req.body,
    createdBy: req.user._id,
  };

  const appointment = await Appointment.create(appointmentData);

  await appointment.populate([
    { path: "patient", select: "firstName lastName phone email" },
    { path: "doctor", select: "firstName lastName specialization" },
  ]);

  res.status(201).json({
    success: true,
    message: "Rendez-vous créé avec succès",
    data: { appointment },
  });
});

// GET /api/appointments - Get all appointments with filters
export const getAppointments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const query = {};

  // Filter by CIN
  if (req.query.cin) {
    const patients = await Patient.find({
      cin: { $regex: req.query.cin, $options: "i" },
    }).select("_id");
    const patientIds = patients.map((p) => p._id);
    query.patient = { $in: patientIds };
  }

  if (req.query.status) {
    query.status = req.query.status;
  }

  if (req.query.doctor) {
    query.doctor = req.query.doctor;
  }

  if (req.query.patient) {
    query.patient = req.query.patient;
  }

  if (req.query.date) {
    const startOfDay = new Date(req.query.date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(req.query.date);
    endOfDay.setHours(23, 59, 59, 999);
    query.appointmentDate = { $gte: startOfDay, $lte: endOfDay };
  }

  // Sorting
  const sortField = req.query.sort || "-appointmentDate";

  const appointments = await Appointment.find(query)
    .sort(sortField)
    .skip(skip)
    .limit(limit)
    .populate("patient", "firstName lastName phone cin")
    .populate("doctor", "firstName lastName specialization")
    .populate("createdBy", "firstName lastName");

  const total = await Appointment.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      appointments,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// GET /api/appointments/today - Get today's appointments
export const getTodayAppointments = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const query = {
    appointmentDate: { $gte: today, $lt: tomorrow },
    status: { $ne: "Annulé" },
  };

  if (req.user.role === "Médecin") {
    query.doctor = req.user._id;
  }

  const appointments = await Appointment.find(query)
    .sort({ startTime: 1 })
    .populate("patient", "firstName lastName phone")
    .populate("doctor", "firstName lastName specialization");

  res.status(200).json({
    success: true,
    data: { appointments },
  });
});

// GET /api/appointments/:id - Get single appointment
export const getAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate("patient", "firstName lastName phone email dateOfBirth gender")
    .populate("doctor", "firstName lastName specialization")
    .populate("createdBy", "firstName lastName")
    .populate("cancelledBy", "firstName lastName");

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Rendez-vous non trouvé",
    });
  }

  res.status(200).json({
    success: true,
    data: { appointment },
  });
});

// PUT /api/appointments/:id - Update appointment
export const updateAppointment = asyncHandler(async (req, res) => {
  let appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Rendez-vous non trouvé",
    });
  }

  if (appointment.status === "Terminé") {
    return res.status(400).json({
      success: false,
      message: "Impossible de modifier un rendez-vous terminé",
    });
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user._id,
  };

  appointment = await Appointment.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate("patient doctor");

  res.status(200).json({
    success: true,
    message: "Rendez-vous mis à jour avec succès",
    data: { appointment },
  });
});

// PUT /api/appointments/:id/cancel - Cancel appointment
export const cancelAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Rendez-vous non trouvé",
    });
  }

  if (appointment.status === "Terminé") {
    return res.status(400).json({
      success: false,
      message: "Impossible d'annuler un rendez-vous terminé",
    });
  }

  appointment.status = "Annulé";
  appointment.cancelReason = req.body.reason;
  appointment.cancelledBy = req.user._id;
  appointment.cancelledAt = new Date();
  await appointment.save();

  res.status(200).json({
    success: true,
    message: "Rendez-vous annulé avec succès",
    data: { appointment },
  });
});

// POST /api/appointments/:id/send-reminder - Send appointment reminder
export const sendReminder = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findById(req.params.id)
    .populate("patient", "firstName lastName email")
    .populate("doctor", "firstName lastName");

  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: "Rendez-vous non trouvé",
    });
  }

  if (!appointment.patient.email) {
    return res.status(400).json({
      success: false,
      message: "Le patient n'a pas d'email enregistré",
    });
  }

  const appointmentDateStr =
    new Date(appointment.appointmentDate).toLocaleDateString("fr-FR") +
    " à " +
    appointment.startTime;

  await sendAppointmentReminder(
    appointment.patient.email,
    `${appointment.patient.firstName} ${appointment.patient.lastName}`,
    appointmentDateStr,
    `${appointment.doctor.firstName} ${appointment.doctor.lastName}`
  );

  appointment.reminderSent = true;
  appointment.reminderSentAt = new Date();
  await appointment.save();

  res.status(200).json({
    success: true,
    message: "Rappel envoyé avec succès",
  });
});

// GET /api/appointments/doctor/:doctorId/schedule - Get doctor's schedule
export const getDoctorSchedule = asyncHandler(async (req, res) => {
  const { doctorId } = req.params;
  const { startDate, endDate } = req.query;

  const query = {
    doctor: doctorId,
    status: { $ne: "Annulé" },
  };

  if (startDate && endDate) {
    query.appointmentDate = {
      $gte: new Date(startDate),
      $lte: new Date(endDate),
    };
  }

  const appointments = await Appointment.find(query)
    .sort({ appointmentDate: 1, startTime: 1 })
    .populate("patient", "firstName lastName");

  res.status(200).json({
    success: true,
    data: { appointments },
  });
});
