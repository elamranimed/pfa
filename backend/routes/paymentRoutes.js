import express from "express";
import {
  createPayment,
  getPayments,
  getPayment,
  updatePayment,
  getPatientPaymentHistory,
  getPaymentStats,
  getMonthlyRevenue,
} from "../controllers/paymentController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validatePayment, validateId } from "../middleware/validator.js";

const router = express.Router();

router.use(protect);

router
  .route("/")
  .get(authorize("Admin", "Secrétaire"), getPayments)
  .post(authorize("Admin", "Secrétaire"), validatePayment, createPayment);

router.get("/stats", authorize("Admin", "Secrétaire"), getPaymentStats);

router.get("/revenue/monthly", authorize("Admin"), getMonthlyRevenue);

router.get(
  "/patient/:patientId/history",
  authorize("Admin", "Secrétaire"),
  getPatientPaymentHistory
);

router
  .route("/:id")
  .get(authorize("Admin", "Secrétaire"), validateId, getPayment)
  .put(authorize("Admin", "Secrétaire"), validateId, updatePayment);

export default router;
