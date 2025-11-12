import crypto from "crypto";
import User from "../models/User.js";
import { generateToken, generateRefreshToken } from "../utils/jwt.js";
import { sendEmail } from "../utils/email.js";
import { asyncHandler } from "../middleware/errorHandler.js";

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password,
    role,
    phone,
    specialization,
    schedule,
  } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: "Un utilisateur avec cet email existe déjà",
    });
  }

  const userData = {
    firstName,
    lastName,
    email,
    password,
    role,
    phone,
    createdBy: req.user ? req.user._id : null,
  };

  if (role === "Médecin") {
    userData.specialization = specialization;
    userData.schedule = schedule;
  }

  const user = await User.create(userData);

  const token = generateToken(user._id, user.role);

  res.status(201).json({
    success: true,
    message: "Utilisateur créé avec succès",
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone,
      },
      token,
    },
  });
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "Email ou mot de passe incorrect",
    });
  }

  if (!user.isActive) {
    return res.status(403).json({
      success: false,
      message: "Votre compte a été désactivé. Contactez l'administrateur.",
    });
  }

  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Email ou mot de passe incorrect",
    });
  }

  user.lastLogin = new Date();
  await user.save();

  const token = generateToken(user._id, user.role);
  const refreshToken = generateRefreshToken(user._id);

  res.status(200).json({
    success: true,
    message: "Connexion réussie",
    data: {
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role,
        phone: user.phone,
        specialization: user.specialization,
        schedule: user.schedule,
      },
      token,
      refreshToken,
    },
  });
});

// POST /api/auth/logout
export const logout = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    message: "Déconnexion réussie",
  });
});

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Utilisateur non trouvé" });
    }

    // Générer un token de réinitialisation sécurisé (32 caractères)
    const resetToken = crypto.randomBytes(32).toString("hex");
    
    // Hash le token avant de le sauvegarder
    const hashedToken = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");
    
    // Sauvegarder le token hashé et sa date d'expiration (10 minutes)
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000; // 10 minutes
    await user.save({ validateBeforeSave: false });

    // Créer le lien de réinitialisation
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    // Afficher dans la console pour debug
    console.log("\n🔑 ===== RÉINITIALISATION DE MOT DE PASSE =====");
    console.log(`📧 Email: ${user.email}`);
    console.log(`👤 Utilisateur: ${user.firstName} ${user.lastName}`);
    console.log(`� Lien: ${resetUrl}`);
    console.log(`⏰ Expire dans: 10 minutes`);
    console.log("==============================================\n");

    // Envoyer l'email avec le lien
    await sendEmail({
      to: user.email,
      subject: "Réinitialisation de mot de passe - Cabinet Médical",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; max-width: 600px;">
          <h2 style="color: #2563eb;">Réinitialisation de mot de passe</h2>
          <p>Bonjour <strong>${user.firstName} ${user.lastName}</strong>,</p>
          <p>Vous avez demandé à réinitialiser votre mot de passe. Cliquez sur le bouton ci-dessous pour créer un nouveau mot de passe :</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${resetUrl}" style="background-color: #2563eb; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; display: inline-block; font-weight: bold;">Réinitialiser mon mot de passe</a>
          </div>
          <p style="color: #6b7280; font-size: 14px;">Ou copiez ce lien dans votre navigateur :</p>
          <p style="word-break: break-all; background-color: #f9fafb; padding: 10px; border-radius: 4px; font-size: 12px;">${resetUrl}</p>
          <p style="color: #dc2626; font-weight: bold;">⚠️ Ce lien expire dans 10 minutes.</p>
          <p style="color: #6b7280; font-size: 14px;">Si vous n'avez pas demandé cette réinitialisation, ignorez cet email.</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #e5e7eb;">
          <p style="color: #6b7280; font-size: 14px;">Cordialement,<br>L'équipe du Cabinet Médical</p>
        </div>
      `,
      text: `Bonjour ${user.firstName} ${user.lastName},\n\nVous avez demandé à réinitialiser votre mot de passe.\n\nCliquez sur ce lien pour créer un nouveau mot de passe :\n${resetUrl}\n\nCe lien expire dans 10 minutes.\n\nSi vous n'avez pas demandé cette réinitialisation, ignorez cet email.\n\nCordialement,\nL'équipe du Cabinet Médical`,
    });

    res.json({
      message: "Un email de réinitialisation a été envoyé à votre adresse",
      success: true,
    });
  } catch (error) {
    console.error("Erreur mot de passe oublié:", error);
    res.status(500).json({
      message: "Erreur lors de l'envoi de l'email",
      error: error.message,
    });
  }
};

// PUT /api/auth/reset-password/:resetToken
export const resetPassword = asyncHandler(async (req, res) => {
  const { resetToken } = req.params;
  const { password } = req.body;

  if (!password || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: "Le mot de passe doit contenir au moins 8 caractères",
    });
  }

  const hashedToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpire: { $gt: Date.now() },
  });

  if (!user) {
    return res.status(400).json({
      success: false,
      message: "Token invalide ou expiré",
    });
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpire = undefined;
  await user.save();

  const token = generateToken(user._id, user.role);

  res.status(200).json({
    success: true,
    message: "Mot de passe réinitialisé avec succès",
    data: { token },
  });
});

// GET /api/auth/me
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  res.status(200).json({
    success: true,
    data: { user },
  });
});

// PUT /api/auth/update-password
export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select("+password");

  const isPasswordValid = await user.comparePassword(currentPassword);

  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      message: "Mot de passe actuel incorrect",
    });
  }

  user.password = newPassword;
  await user.save();

  const token = generateToken(user._id, user.role);

  res.status(200).json({
    success: true,
    message: "Mot de passe mis à jour avec succès",
    data: { token },
  });
});
