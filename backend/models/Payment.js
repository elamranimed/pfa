import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: [true, "Patient is required"],
    },
    consultation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Consultation",
    },
    amount: {
      type: Number,
      required: [true, "Payment amount is required"],
      min: [0, "Amount must be positive"],
    },
    paymentDate: {
      type: Date,
      required: [true, "Payment date is required"],
      default: Date.now,
    },
    paymentMethod: {
      type: String,
      enum: {
        values: ["Espèces", "Carte bancaire", "Chèque", "Virement", "Autre"],
        message: "Invalid payment method",
      },
      required: [true, "Payment method is required"],
    },
    status: {
      type: String,
      enum: {
        values: ["Payé", "Annulé", "Remboursé"],
        message: "Invalid payment status",
      },
      default: "Payé",
    },
    transactionId: {
      type: String,
      trim: true,
      maxlength: [100, "Transaction ID cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [200, "Description cannot exceed 200 characters"],
    },
    invoiceNumber: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    notes: {
      type: String,
      maxlength: [300, "Notes cannot exceed 300 characters"],
    },
    refundReason: {
      type: String,
      maxlength: [200, "Refund reason cannot exceed 200 characters"],
    },
    refundDate: Date,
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

paymentSchema.index({ patient: 1, paymentDate: -1 });
paymentSchema.index({ paymentDate: 1 });
paymentSchema.index({ status: 1 });

paymentSchema.pre("save", async function (next) {
  if (this.isNew && !this.invoiceNumber) {
    const count = await this.constructor.countDocuments();
    const year = new Date().getFullYear();
    this.invoiceNumber = `INV-${year}-${String(count + 1).padStart(6, "0")}`;
  }
  next();
});

const Payment = mongoose.model("Payment", paymentSchema);

export default Payment;
