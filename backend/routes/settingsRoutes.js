import express from "express";
import {
  getSettings,
  updateSettings,
} from "../controllers/settingsController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Public route to get settings (for invoice generation)
router.get("/", getSettings);

// Admin only route to update settings
router.put("/", protect, authorize("Admin"), updateSettings);

export default router;
