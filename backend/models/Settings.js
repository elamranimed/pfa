import mongoose from "mongoose";

const settingsSchema = new mongoose.Schema(
  {
    cabinetName: {
      type: String,
      required: [true, "Cabinet name is required"],
      trim: true,
      default: "Cabinet Médical",
    },
    address: {
      type: String,
      trim: true,
      default: "123 Avenue Mohammed V",
    },
    city: {
      type: String,
      trim: true,
      default: "Casablanca",
    },
    country: {
      type: String,
      trim: true,
      default: "Maroc",
    },
    phone: {
      type: String,
      trim: true,
      default: "+212 5 22 XX XX XX",
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "contact@cabinet.ma",
    },
    website: {
      type: String,
      trim: true,
    },
    logo: {
      type: String,
      trim: true,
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

// Only allow one settings document
settingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({});
  }
  return settings;
};

const Settings = mongoose.model("Settings", settingsSchema);

export default Settings;
