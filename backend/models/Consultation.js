import mongoose from "mongoose";

const consultationSchema = new mongoose.Schema(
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
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
    },
    consultationDate: {
      type: Date,
      required: [true, "Consultation date is required"],
      default: Date.now,
    },
    chiefComplaint: {
      type: String,
      required: [true, "Chief complaint is required"],
      trim: true,
      maxlength: [300, "Chief complaint cannot exceed 300 characters"],
    },
    symptoms: [
      {
        type: String,
        trim: true,
      },
    ],
    vitalSigns: {
      bloodPressure: {
        systolic: Number,
        diastolic: Number,
      },
      heartRate: {
        type: Number,
        min: [0, "Heart rate must be positive"],
        max: [300, "Heart rate seems invalid"],
      },
      temperature: {
        type: Number,
        min: [30, "Temperature seems invalid"],
        max: [45, "Temperature seems invalid"],
      },
      weight: {
        type: Number,
        min: [0, "Weight must be positive"],
      },
      height: {
        type: Number,
        min: [0, "Height must be positive"],
      },
      oxygenSaturation: {
        type: Number,
        min: [0, "Oxygen saturation must be between 0 and 100"],
        max: [100, "Oxygen saturation must be between 0 and 100"],
      },
    },
    physicalExamination: {
      type: String,
      maxlength: [1000, "Physical examination cannot exceed 1000 characters"],
    },
    diagnosis: {
      type: String,
      required: [true, "Diagnosis is required"],
      trim: true,
      maxlength: [500, "Diagnosis cannot exceed 500 characters"],
    },
    prescriptions: [
      {
        medication: {
          type: String,
          required: true,
          trim: true,
        },
        dosage: {
          type: String,
          required: true,
          trim: true,
        },
        frequency: {
          type: String,
          required: true,
          trim: true,
        },
        duration: {
          type: String,
          required: true,
          trim: true,
        },
        instructions: {
          type: String,
          trim: true,
        },
      },
    ],
    labTests: [
      {
        testName: {
          type: String,
          trim: true,
        },
        status: {
          type: String,
          enum: ["Demandé", "En cours", "Terminé"],
          default: "Demandé",
        },
        result: String,
        notes: String,
      },
    ],
    treatment: {
      type: String,
      maxlength: [1000, "Treatment details cannot exceed 1000 characters"],
    },
    followUpDate: Date,
    followUpInstructions: {
      type: String,
      maxlength: [500, "Follow-up instructions cannot exceed 500 characters"],
    },
    notes: {
      type: String,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },
    attachments: [
      {
        fileName: String,
        fileUrl: String,
        fileType: String,
        uploadedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

consultationSchema.index({ patient: 1, consultationDate: -1 });
consultationSchema.index({ doctor: 1, consultationDate: -1 });

const Consultation = mongoose.model("Consultation", consultationSchema);

export default Consultation;
