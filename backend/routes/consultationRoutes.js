import express from "express";
import {
  createConsultation,
  getConsultations,
  getConsultation,
  updateConsultation,
  deleteConsultation,
  getPatientConsultationHistory,
  getConsultationStats,
} from "../controllers/consultationController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validateConsultation, validateId } from "../middleware/validator.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "Médecin"), getConsultations)
  .post(authorize("Médecin"), validateConsultation, createConsultation);

router.get("/stats", authorize("Admin", "Médecin"), getConsultationStats);

router.get(
  "/patient/:patientId/history",
  authorize("Admin", "Médecin"),
  getPatientConsultationHistory
);

router
  .route("/:id")
  .get(authorize("Admin", "Médecin"), validateId, getConsultation)
  .put(authorize("Médecin"), validateId, updateConsultation)
  .delete(authorize("Admin", "Médecin"), validateId, deleteConsultation);

export default router;
