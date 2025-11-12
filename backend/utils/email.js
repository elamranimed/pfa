import nodemailer from "nodemailer";

// Créer le transporter dynamiquement pour s'assurer que les variables d'environnement sont chargées
const createTransporter = () => {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

export const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: `Cabinet Medical <${process.env.EMAIL_FROM}>`,
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent:", info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error("Email sending failed:", error);
    throw new Error("Failed to send email");
  }
};

export const sendPasswordResetEmail = async (email, resetToken, userName) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Réinitialisation de mot de passe</h2>
      <p>Bonjour ${userName},</p>
      <p>Vous avez demandé la réinitialisation de votre mot de passe.</p>
      <p>Cliquez sur le lien ci-dessous pour réinitialiser votre mot de passe:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0;">
        Réinitialiser le mot de passe
      </a>
      <p>Ce lien expirera dans 10 minutes.</p>
      <p>Si vous n'avez pas demandé cette réinitialisation, veuillez ignorer cet email.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px;">Cabinet Médical - Système de Gestion</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: "Réinitialisation de mot de passe",
    html,
    text: `Réinitialiser votre mot de passe: ${resetUrl}`,
  });
};

export const sendAppointmentReminder = async (
  email,
  patientName,
  appointmentDate,
  doctorName
) => {
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #333;">Rappel de rendez-vous</h2>
      <p>Bonjour ${patientName},</p>
      <p>Ceci est un rappel pour votre rendez-vous:</p>
      <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 20px 0;">
        <p><strong>Date:</strong> ${appointmentDate}</p>
        <p><strong>Médecin:</strong> Dr. ${doctorName}</p>
      </div>
      <p>Nous vous attendons à l'heure prévue.</p>
      <p>En cas d'empêchement, veuillez nous contacter le plus tôt possible.</p>
      <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
      <p style="color: #666; font-size: 12px;">Cabinet Médical - Système de Gestion</p>
    </div>
  `;

  return sendEmail({
    to: email,
    subject: "Rappel de rendez-vous",
    html,
    text: `Rappel: Rendez-vous le ${appointmentDate} avec Dr. ${doctorName}`,
  });
};

export default createTransporter;
