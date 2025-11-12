import express from "express";
import {
  getDashboardStats,
  getChartData,
  getRecentActivity,
} from "../controllers/dashboardController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.get(
  "/stats",
  authorize("Admin", "Médecin", "Secrétaire"),
  getDashboardStats
);

router.get("/charts", authorize("Admin"), getChartData);

router.get(
  "/recent-activity",
  authorize("Admin", "Médecin", "Secrétaire"),
  getRecentActivity
);

export default router;
