import Patient from "../models/Patient.js";
import Appointment from "../models/Appointment.js";
import Consultation from "../models/Consultation.js";
import Payment from "../models/Payment.js";
import User from "../models/User.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// GET /api/dashboard/stats - Get dashboard statistics
export const getDashboardStats = asyncHandler(async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const startOfYear = new Date(today.getFullYear(), 0, 1);

  const stats = {};

  if (req.user.role === "Admin" || req.user.role === "Secrétaire") {
    const totalPatients = await Patient.countDocuments({ isActive: true });
    const totalDoctors = await User.countDocuments({
      role: "Médecin",
      isActive: true,
    });

    const todayAppointments = await Appointment.countDocuments({
      appointmentDate: { $gte: today, $lt: tomorrow },
      status: { $ne: "Annulé" },
    });

    const pendingAppointments = await Appointment.countDocuments({
      appointmentDate: { $gte: today },
      status: { $in: ["Programmé", "Confirmé"] },
    });

    const todayRevenue = await Payment.aggregate([
      { $match: { paymentDate: { $gte: today }, status: "Payé" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    const monthRevenue = await Payment.aggregate([
      { $match: { paymentDate: { $gte: startOfMonth }, status: "Payé" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]);

    stats.overview = {
      totalPatients,
      totalDoctors,
      todayAppointments,
      pendingAppointments,
      todayRevenue: todayRevenue.length > 0 ? todayRevenue[0].total : 0,
      monthRevenue: monthRevenue.length > 0 ? monthRevenue[0].total : 0,
    };
  }

  if (req.user.role === "Médecin") {
    const todayAppointments = await Appointment.find({
      doctor: req.user._id,
      appointmentDate: { $gte: today, $lt: tomorrow },
      status: { $ne: "Annulé" },
    }).populate("patient", "firstName lastName");

    const myPatientsCount = await Consultation.distinct("patient", {
      doctor: req.user._id,
    });

    const todayConsultations = await Consultation.countDocuments({
      doctor: req.user._id,
      consultationDate: { $gte: today },
    });

    const monthConsultations = await Consultation.countDocuments({
      doctor: req.user._id,
      consultationDate: { $gte: startOfMonth },
    });

    stats.doctorStats = {
      todayAppointments,
      totalPatients: myPatientsCount.length,
      todayConsultations,
      monthConsultations,
    };
  }

  const recentAppointments = await Appointment.find(
    req.user.role === "Médecin"
      ? { doctor: req.user._id, appointmentDate: { $gte: today } }
      : { appointmentDate: { $gte: today } }
  )
    .sort({ appointmentDate: 1, startTime: 1 })
    .limit(5)
    .populate("patient", "firstName lastName")
    .populate("doctor", "firstName lastName");

  const recentPayments = await Payment.find()
    .sort({ createdAt: -1 })
    .limit(5)
    .populate("patient", "firstName lastName")
    .populate("createdBy", "firstName lastName");

  stats.recentAppointments = recentAppointments;
  stats.recentPayments = recentPayments;

  res.status(200).json({
    success: true,
    data: stats,
  });
});

// GET /api/dashboard/charts - Get chart data
export const getChartData = asyncHandler(async (req, res) => {
  const today = new Date();
  const last7Days = new Date(today);
  last7Days.setDate(last7Days.getDate() - 7);

  const dailyAppointments = await Appointment.aggregate([
    {
      $match: {
        appointmentDate: { $gte: last7Days },
        status: { $ne: "Annulé" },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: { format: "%Y-%m-%d", date: "$appointmentDate" },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const dailyRevenue = await Payment.aggregate([
    {
      $match: {
        paymentDate: { $gte: last7Days },
        status: "Payé",
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$paymentDate" } },
        total: { $sum: "$amount" },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const appointmentStatusDistribution = await Appointment.aggregate([
    { $match: { appointmentDate: { $gte: last7Days } } },
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const paymentMethodDistribution = await Payment.aggregate([
    { $match: { paymentDate: { $gte: last7Days }, status: "Payé" } },
    {
      $group: {
        _id: "$paymentMethod",
        total: { $sum: "$amount" },
        count: { $sum: 1 },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      dailyAppointments,
      dailyRevenue,
      appointmentStatusDistribution,
      paymentMethodDistribution,
    },
  });
});

// GET /api/dashboard/recent-activity - Get recent activity
export const getRecentActivity = asyncHandler(async (req, res) => {
  const limit = parseInt(req.query.limit) || 10;

  const recentConsultations = await Consultation.find(
    req.user.role === "Médecin" ? { doctor: req.user._id } : {}
  )
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("patient", "firstName lastName")
    .populate("doctor", "firstName lastName");

  const recentPayments = await Payment.find()
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("patient", "firstName lastName")
    .populate("createdBy", "firstName lastName");

  res.status(200).json({
    success: true,
    data: {
      recentConsultations,
      recentPayments,
    },
  });
});
