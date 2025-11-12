import express from "express";
import {
  getUsers,
  getUser,
  getDoctors,
  updateUser,
  deleteUser,
  toggleUserStatus,
} from "../controllers/userController.js";
import { protect, authorize } from "../middleware/auth.js";
import { validateId } from "../middleware/validator.js";

const router = express.Router();

router.use(protect);

router.get("/", authorize("Admin"), getUsers);

router.get("/doctors", authorize("Admin", "Médecin", "Secrétaire"), getDoctors);

router
  .route("/:id")
  .get(authorize("Admin"), validateId, getUser)
  .put(authorize("Admin"), validateId, updateUser)
  .delete(authorize("Admin"), validateId, deleteUser);

router.put(
  "/:id/toggle-status",
  authorize("Admin"),
  validateId,
  toggleUserStatus
);

export default router;
