import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient is required"],
    },
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Doctor is required"],
    },
    appointmentDate: {
      type: Date,
      required: [true, "Appointment date is required"],
      validate: {
        validator: function (value) {
          return value > new Date();
        },
        message: "Appointment date must be in the future",
      },
    },
    startTime: {
      type: String,
      required: [true, "Start time is required"],
      match: [
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Please provide valid time format (HH:MM)",
      ],
    },
    endTime: {
      type: String,
      required: [true, "End time is required"],
      match: [
        /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
        "Please provide valid time format (HH:MM)",
      ],
    },
    duration: {
      type: Number,
      default: 30,
      min: [15, "Duration must be at least 15 minutes"],
      max: [240, "Duration cannot exceed 240 minutes"],
    },
    reason: {
      type: String,
      required: [true, "Reason for appointment is required"],
      trim: true,
      maxlength: [200, "Reason cannot exceed 200 characters"],
    },
    status: {
      type: String,
      enum: {
        values: [
          "Programmé",
          "Confirmé",
          "En cours",
          "Terminé",
          "Annulé",
          "Absent",
        ],
        message: "Invalid appointment status",
      },
      default: "Programmé",
    },
    type: {
      type: String,
      enum: ["Consultation", "Contrôle", "Urgence", "Autre"],
      default: "Consultation",
    },
    notes: {
      type: String,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
    reminderSentAt: Date,
    cancelReason: {
      type: String,
      maxlength: [200, "Cancel reason cannot exceed 200 characters"],
    },
    cancelledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    cancelledAt: Date,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
  }
);

appointmentSchema.index({ appointmentDate: 1, doctor: 1 });
appointmentSchema.index({ patient: 1, appointmentDate: -1 });
appointmentSchema.index({ status: 1, appointmentDate: 1 });

appointmentSchema.pre("save", function (next) {
  if (this.status === "Annulé" && !this.cancelledAt) {
    this.cancelledAt = new Date();
  }
  next();
});

const Appointment = mongoose.model("Appointment", appointmentSchema);

export default Appointment;
