import mongoose from "mongoose";

const contactSchema = new mongoose.Schema(
  {
    firstName: { type: String, default: "", maxlength: 80 },
    lastName: { type: String, default: "", maxlength: 80 },
    email: { type: String, required: true, maxlength: 200 },
    phone: { type: String, default: "", maxlength: 40 },
    reason: { type: String, default: "", maxlength: 60 },
    message: { type: String, required: true, maxlength: 5000 },
    source: { type: String, default: "contact", maxlength: 40 },
    status: { type: String, enum: ["new", "read", "replied"], default: "new", index: true },
    emailSent: { type: Boolean, default: false },
    emailError: { type: String, default: "" },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" },
  },
  { timestamps: true }
);

export const Contact = mongoose.model("Contact", contactSchema);
