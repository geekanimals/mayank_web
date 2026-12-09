import mongoose from "mongoose";

/*
  Website visitors. The first sign-in is always with Google (LinkedIn later);
  after that a visitor can set a password on their profile and log in with
  email + password. Only a scrypt hash of the password is stored, never the password.
*/
const userSchema = new mongoose.Schema(
  {
    provider: { type: String, enum: ["google", "linkedin"], default: "google" }, // how the account was first created
    googleId: { type: String, unique: true, sparse: true },
    linkedinId: { type: String, unique: true, sparse: true },
    email: { type: String, required: true, lowercase: true, trim: true, maxlength: 200, index: true },
    emailVerified: { type: Boolean, default: false },
    name: { type: String, trim: true, maxlength: 200, default: "" },
    firstName: { type: String, trim: true, maxlength: 100, default: "" },
    lastName: { type: String, trim: true, maxlength: 100, default: "" },
    picture: { type: String, trim: true, maxlength: 1000, default: "" },
    locale: { type: String, trim: true, maxlength: 20, default: "" },
    passwordHash: { type: String, default: "", select: false },
    passwordSetAt: { type: Date },
    loginCount: { type: Number, default: 0 },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

/* What the website and the admin panel get back (never internal fields) */
userSchema.methods.toPublic = function toPublic() {
  return {
    id: String(this._id),
    provider: this.provider,
    linked: { google: Boolean(this.googleId), linkedin: Boolean(this.linkedinId), password: Boolean(this.passwordSetAt) },
    email: this.email,
    emailVerified: this.emailVerified,
    name: this.name,
    firstName: this.firstName,
    lastName: this.lastName,
    picture: this.picture,
    locale: this.locale,
    hasPassword: Boolean(this.passwordSetAt),
    passwordSetAt: this.passwordSetAt,
    loginCount: this.loginCount,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model("User", userSchema);
