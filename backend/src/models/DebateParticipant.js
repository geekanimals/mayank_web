import mongoose from "mongoose";

/* A signed-in user who joined a debate */
const participantSchema = new mongoose.Schema(
  {
    debate: { type: mongoose.Schema.Types.ObjectId, ref: "Debate", required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    side: { type: String, enum: ["a", "b", "listen"], default: "listen" }, // a = sideA, b = sideB
    point: { type: String, trim: true, maxlength: 1500, default: "" }, // opening argument
    linkedinCommentUrl: { type: String, trim: true, maxlength: 600, default: "" },
    attended: { type: Boolean, default: false },
    calendarAdded: { type: Boolean, default: false }, // invited to the Google Calendar event
  },
  { timestamps: true }
);

participantSchema.index({ debate: 1, user: 1 }, { unique: true });

export const DebateParticipant = mongoose.model("DebateParticipant", participantSchema);
