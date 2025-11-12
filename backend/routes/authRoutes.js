import express from "express";
import {
  register,
  login,
  logout,
  forgotPassword,
  resetPassword,
  getCurrentUser,
  updatePassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validateRegister, validateLogin } from "../middleware/validator.js";
import { body } from "express-validator";
import { validate } from "../middleware/validator.js";

const router = express.Router();

router.post("/register", protect, validateRegister, register);
router.post("/login", validateLogin, login);
router.post("/logout", protect, logout);
router.post(
  "/forgot-password",
  [body("email").isEmail().withMessage("Email invalide"), validate],
  forgotPassword
);
router.put("/reset-password/:resetToken", resetPassword);
router.get("/me", protect, getCurrentUser);
router.put(
  "/update-password",
  protect,
  [
    body("currentPassword")
      .notEmpty()
      .withMessage("Le mot de passe actuel est requis"),
    body("newPassword")
      .isLength({ min: 8 })
      .withMessage(
        "Le nouveau mot de passe doit contenir au moins 8 caractères"
      ),
    validate,
  ],
  updatePassword
);

export default router;
