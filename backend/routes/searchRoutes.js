import express from "express";
import {
  globalSearch,
  searchPatients,
  searchDoctors,
} from "../controllers/searchController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.get("/", authorize("Admin", "Médecin", "Secrétaire"), globalSearch);

router.get(
  "/patients",
  authorize("Admin", "Médecin", "Secrétaire"),
  searchPatients
);

router.get("/doctors", authorize("Admin", "Secrétaire"), searchDoctors);

export default router;
