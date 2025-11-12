import express from "express";
import {
  createAppointment,
  getAppointments,
  getTodayAppointments,
  getAppointment,
  updateAppointment,
  cancelAppointment,
  sendReminder,
  getDoctorSchedule,
} from "../controllers/appointmentController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validateAppointment, validateId } from "../middleware/validator.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "Médecin", "Secrétaire"), getAppointments)
  .post(
    authorize("Admin", "Secrétaire"),
    validateAppointment,
    createAppointment
  );

router.get(
  "/today",
  authorize("Admin", "Médecin", "Secrétaire"),
  getTodayAppointments
);

router.get(
  "/doctor/:doctorId/schedule",
  authorize("Admin", "Secrétaire"),
  getDoctorSchedule
);

router
  .route("/:id")
  .get(authorize("Admin", "Médecin", "Secrétaire"), validateId, getAppointment)
  .put(authorize("Admin", "Secrétaire"), validateId, updateAppointment);

router.put(
  "/:id/cancel",
  authorize("Admin", "Secrétaire"),
  validateId,
  cancelAppointment
);

router.post(
  "/:id/send-reminder",
  authorize("Admin", "Secrétaire"),
  validateId,
  sendReminder
);

export default router;
