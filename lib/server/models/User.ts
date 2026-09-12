import mongoose, { Schema, InferSchemaType, Model } from "mongoose";

const AddressSchema = new Schema(
  {
    name: { type: String, required: true },
    mobile: { type: String, required: true },
    house: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    country: { type: String, required: true, default: "India" },
    pinCode: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    phone: { type: String, trim: true },
    role: { type: String, enum: ["customer", "admin"], default: "customer" },
    avatarUrl: { type: String },
    status: { type: String, enum: ["active", "disabled"], default: "active" },
    addresses: { type: [AddressSchema], default: [] },
    // Dev-mode email verification (OTP shown on-screen, no email provider configured — see
    // app/api/auth/register/route.ts and app/api/auth/verify-otp/route.ts). Defaults to true so
    // existing users aren't retroactively locked out; new registrations set this to false.
    emailVerified: { type: Boolean, default: true },
    otpHash: { type: String },
    otpExpires: { type: Date },
    // Dev-mode forgot-password (reset code shown on-screen, no email provider configured — see
    // app/api/auth/forgot-password/route.ts).
    resetCodeHash: { type: String },
    resetCodeExpires: { type: Date },
  },
  { timestamps: true }
);

export type UserDoc = InferSchemaType<typeof UserSchema> & { _id: mongoose.Types.ObjectId };

export const User = (mongoose.models.User as Model<UserDoc>) ?? mongoose.model<UserDoc>("User", UserSchema);
