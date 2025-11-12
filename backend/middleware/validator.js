import { body, param, query, validationResult } from "express-validator";

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Erreurs de validation",
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

export const validateRegister = [
  body("firstName").trim().notEmpty().withMessage("Le prénom est requis"),
  body("lastName").trim().notEmpty().withMessage("Le nom est requis"),
  body("email").isEmail().withMessage("Email invalide"),
  body("password")
    .isLength({ min: 8 })
    .withMessage("Le mot de passe doit contenir au moins 8 caractères"),
  body("role")
    .isIn(["Admin", "Médecin", "Secrétaire"])
    .withMessage("Rôle invalide"),
  body("phone")
    .matches(/^[0-9]{10}$/)
    .withMessage("Numéro de téléphone invalide"),
  validate,
];

export const validateLogin = [
  body("email").isEmail().withMessage("Email invalide"),
  body("password").notEmpty().withMessage("Le mot de passe est requis"),
  validate,
];

export const validatePatient = [
  body("firstName").trim().notEmpty().withMessage("Le prénom est requis"),
  body("lastName").trim().notEmpty().withMessage("Le nom est requis"),
  body("dateOfBirth").isISO8601().withMessage("Date de naissance invalide"),
  body("gender")
    .isIn(["Homme", "Femme", "Autre"])
    .withMessage("Genre invalide"),
  body("phone")
    .matches(/^[0-9]{10}$/)
    .withMessage("Numéro de téléphone invalide"),
  body("email").optional().isEmail().withMessage("Email invalide"),
  validate,
];

export const validateAppointment = [
  body("patient").isMongoId().withMessage("ID patient invalide"),
  body("doctor").isMongoId().withMessage("ID médecin invalide"),
  body("appointmentDate")
    .isISO8601()
    .withMessage("Date de rendez-vous invalide"),
  body("startTime")
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Heure de début invalide"),
  body("endTime")
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage("Heure de fin invalide"),
  body("reason").trim().notEmpty().withMessage("La raison est requise"),
  validate,
];

export const validateConsultation = [
  body("patient").isMongoId().withMessage("ID patient invalide"),
  body("chiefComplaint")
    .trim()
    .notEmpty()
    .withMessage("La plainte principale est requise"),
  body("diagnosis").trim().notEmpty().withMessage("Le diagnostic est requis"),
  validate,
];

export const validatePayment = [
  body("patient").isMongoId().withMessage("ID patient invalide"),
  body("amount").isFloat({ min: 0 }).withMessage("Montant invalide"),
  body("paymentMethod")
    .isIn(["Espèces", "Carte bancaire", "Chèque", "Virement", "Autre"])
    .withMessage("Méthode de paiement invalide"),
  validate,
];

export const validateId = [
  param("id").isMongoId().withMessage("ID invalide"),
  validate,
];
