import mongoose from "mongoose";

/*
  The Google account whose Calendar creates the debate Meet links and invites
  (connected once from Admin -> Settings). Only one connection exists.
  The refresh token is stored encrypted (see lib/googleCalendar.js).
*/
const calendarConnectionSchema = new mongoose.Schema(
  {
    key: { type: String, default: "google", unique: true },
    email: { type: String, default: "" },
    refreshTokenEnc: { type: String, default: "", select: false },
    connectedAt: { type: Date },
  },
  { timestamps: true }
);

export const CalendarConnection = mongoose.model("CalendarConnection", calendarConnectionSchema);
