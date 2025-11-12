import express from "express";
import {
  createPatient,
  getPatients,
  getPatient,
  updatePatient,
  deletePatient,
  getPatientHistory,
  getPatientStats,
} from "../controllers/patientController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validatePatient, validateId } from "../middleware/validator.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "Médecin", "Secrétaire"), getPatients)
  .post(authorize("Admin", "Secrétaire"), validatePatient, createPatient);

router.get("/stats", authorize("Admin"), getPatientStats);

router
  .route("/:id")
  .get(authorize("Admin", "Médecin", "Secrétaire"), validateId, getPatient)
  .put(authorize("Admin", "Secrétaire"), validateId, updatePatient)
  .delete(authorize("Admin", "Secrétaire"), validateId, deletePatient);

router.get(
  "/:id/history",
  authorize("Admin", "Médecin", "Secrétaire"),
  validateId,
  getPatientHistory
);

export default router;
