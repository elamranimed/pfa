import Payment from "../models/Payment.js";
import Patient from "../models/Patient.js";
import Consultation from "../models/Consultation.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// POST /api/payments - Create new payment
export const createPayment = asyncHandler(async (req, res) => {
  const { patient, consultation } = req.body;

  const patientExists = await Patient.findById(patient);
  if (!patientExists) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  if (consultation) {
    const consultationExists = await Consultation.findById(consultation);
    if (!consultationExists) {
      return res.status(404).json({
        success: false,
        message: "Consultation non trouvée",
      });
    }
  }

  const paymentData = {
    ...req.body,
    createdBy: req.user._id,
  };

  const payment = await Payment.create(paymentData);

  await payment.populate([
    { path: "patient", select: "firstName lastName" },
    { path: "consultation" },
    { path: "createdBy", select: "firstName lastName" },
  ]);

  res.status(201).json({
    success: true,
    message: "Paiement enregistré avec succès",
    data: { payment },
  });
});

// GET /api/payments - Get all payments with filters
export const getPayments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const query = {};

  if (req.query.patient) {
    query.patient = req.query.patient;
  }

  if (req.query.status) {
    query.status = req.query.status;
  }

  if (req.query.paymentMethod) {
    query.paymentMethod = req.query.paymentMethod;
  }

  if (req.query.startDate && req.query.endDate) {
    query.paymentDate = {
      $gte: new Date(req.query.startDate),
      $lte: new Date(req.query.endDate),
    };
  }

  const payments = await Payment.find(query)
    .sort({ paymentDate: -1 })
    .skip(skip)
    .limit(limit)
    .populate("patient", "firstName lastName phone")
    .populate("consultation")
    .populate("createdBy", "firstName lastName");

  const total = await Payment.countDocuments(query);

  res.status(200).json({
    success: true,
    data: {
      payments,
      pagination: {
        total,
        page,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// GET /api/payments/:id - Get single payment
export const getPayment = asyncHandler(async (req, res) => {
  const payment = await Payment.findById(req.params.id)
    .populate("patient", "firstName lastName phone email")
    .populate("consultation")
    .populate("createdBy", "firstName lastName")
    .populate("updatedBy", "firstName lastName");

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: "Paiement non trouvé",
    });
  }

  res.status(200).json({
    success: true,
    data: { payment },
  });
});

// PUT /api/payments/:id - Update payment
export const updatePayment = asyncHandler(async (req, res) => {
  let payment = await Payment.findById(req.params.id);

  if (!payment) {
    return res.status(404).json({
      success: false,
      message: "Paiement non trouvé",
    });
  }

  const updateData = {
    ...req.body,
    updatedBy: req.user._id,
  };

  payment = await Payment.findByIdAndUpdate(req.params.id, updateData, {
    new: true,
    runValidators: true,
  }).populate("patient consultation");

  res.status(200).json({
    success: true,
    message: "Paiement mis à jour avec succès",
    data: { payment },
  });
});

// GET /api/payments/patient/:patientId/history - Get patient payment history
export const getPatientPaymentHistory = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  const patient = await Patient.findById(patientId);
  if (!patient) {
    return res.status(404).json({
      success: false,
      message: "Patient non trouvé",
    });
  }

  const payments = await Payment.find({ patient: patientId })
    .sort({ paymentDate: -1 })
    .populate("consultation");

  const totalPaid = await Payment.aggregate([
    { $match: { patient: patient._id, status: "Payé" } },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      patient: {
        id: patient._id,
        firstName: patient.firstName,
        lastName: patient.lastName,
      },
      payments,
      totalPaid: totalPaid.length > 0 ? totalPaid[0].total : 0,
    },
  });
});

// GET /api/payments/stats - Get payment statistics
export const getPaymentStats = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todayPayments = await Payment.aggregate([
    { $match: { paymentDate: { $gte: today }, status: "Payé" } },
    { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ]);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const monthPayments = await Payment.aggregate([
    { $match: { paymentDate: { $gte: startOfMonth }, status: "Payé" } },
    { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ]);

  const startOfYear = new Date(today.getFullYear(), 0, 1);
  const yearPayments = await Payment.aggregate([
    { $match: { paymentDate: { $gte: startOfYear }, status: "Payé" } },
    { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } },
  ]);

  const paymentMethodDistribution = await Payment.aggregate([
    { $match: { status: "Payé" } },
    {
      $group: {
        _id: "$paymentMethod",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ]);

  const pendingPayments = await Payment.countDocuments({
    status: "En attente",
  });

  res.status(200).json({
    success: true,
    data: {
      today: {
        total: todayPayments.length > 0 ? todayPayments[0].total : 0,
        count: todayPayments.length > 0 ? todayPayments[0].count : 0,
      },
      month: {
        total: monthPayments.length > 0 ? monthPayments[0].total : 0,
        count: monthPayments.length > 0 ? monthPayments[0].count : 0,
      },
      year: {
        total: yearPayments.length > 0 ? yearPayments[0].total : 0,
        count: yearPayments.length > 0 ? yearPayments[0].count : 0,
      },
      paymentMethodDistribution,
      pendingPayments,
    },
  });
});

// GET /api/payments/revenue/monthly - Get monthly revenue
export const getMonthlyRevenue = asyncHandler(async (req, res) => {
  const year = parseInt(req.query.year) || new Date().getFullYear();

  const monthlyRevenue = await Payment.aggregate([
    {
      $match: {
        status: "Payé",
        paymentDate: {
          $gte: new Date(year, 0, 1),
          $lt: new Date(year + 1, 0, 1),
        },
      },
    },
    {
      $group: {
        _id: { $month: "$paymentDate" },
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: { year, monthlyRevenue },
  });
});
