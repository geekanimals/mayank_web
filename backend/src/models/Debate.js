import mongoose from "mongoose";

/*
  A debate: topic posted on LinkedIn, people join on the website (login needed),
  the debate itself happens on Google Meet (or Zoom) at the set time.
*/
const highlightSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, maxlength: 120, default: "" },
    side: { type: String, enum: ["a", "b", "neutral"], default: "neutral" },
    text: { type: String, trim: true, maxlength: 1500, default: "" },
    url: { type: String, trim: true, maxlength: 600, default: "" }, // link to the LinkedIn comment
  },
  { _id: true }
);

const screenshotSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, maxlength: 600, required: true },
    caption: { type: String, trim: true, maxlength: 200, default: "" },
  },
  { _id: true }
);

const debateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: { type: String, required: true, unique: true, trim: true, maxlength: 140 },
    topic: { type: String, trim: true, maxlength: 4000, default: "" }, // the question / description
    sideA: { type: String, trim: true, maxlength: 60, default: "For" },
    sideB: { type: String, trim: true, maxlength: 60, default: "Against" },

    linkedinUrl: { type: String, trim: true, maxlength: 600, default: "" }, // the LinkedIn post
    linkedinEmbed: { type: String, trim: true, maxlength: 300, default: "" }, // https://www.linkedin.com/embed/feed/update/urn:li:...

    startAt: { type: Date, required: true },
    durationMin: { type: Number, default: 60, min: 15, max: 600 },
    platform: { type: String, enum: ["meet", "zoom", "other"], default: "meet" },
    meetLink: { type: String, trim: true, maxlength: 600, default: "" }, // shown only to people who joined
    meetLinkUpdatedAt: { type: Date },
    autoMeet: { type: Boolean, default: false }, // automatic Meet + Calendar invites (off: the admin pastes the link)
    calendarEventId: { type: String, default: "" },
    calendarError: { type: String, default: "" },

    seatLimit: { type: Number, default: 0, min: 0 }, // speakers (both sides); 0 = no limit. Listeners are never limited
    status: { type: String, enum: ["draft", "published", "cancelled"], default: "draft" },

    highlights: { type: [highlightSchema], default: [] }, // top comments copied from LinkedIn
    screenshots: { type: [screenshotSchema], default: [] }, // screenshots of LinkedIn comments
    coverImage: { type: String, trim: true, maxlength: 600, default: "" },

    recordingUrl: { type: String, trim: true, maxlength: 600, default: "" },
    summary: { type: String, trim: true, maxlength: 6000, default: "" },
  },
  { timestamps: true }
);

debateSchema.index({ status: 1, startAt: -1 });

/* upcoming / live / completed come from the clock; draft / cancelled from the admin */
debateSchema.methods.phase = function phase(now = Date.now()) {
  if (this.status !== "published") return this.status;
  const start = new Date(this.startAt).getTime();
  const end = start + (this.durationMin || 60) * 60 * 1000;
  if (now < start) return "upcoming";
  if (now < end) return "live";
  return "completed";
};

export const Debate = mongoose.model("Debate", debateSchema);
