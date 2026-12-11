import mongoose from "mongoose";

const registrationSchema = new mongoose.Schema({
  event: { type: mongoose.Schema.Types.ObjectId, ref: "Event", required: true, index: true },
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  ticket: { type: mongoose.Schema.Types.ObjectId, required: true },
  registrationId: { type: String, required: true, unique: true },
  attendeeName: { type: String, default: "" },
  attendeeEmail: { type: String, default: "" },
  attendeePhone: { type: String, default: "" },
  answers: { type: mongoose.Schema.Types.Mixed, default: {} },
  status: { type: String, enum: ["registered", "cancelled"], default: "registered" }
}, { timestamps: true });

registrationSchema.index({ event: 1, attendeeEmail: 1 }, { unique: true });

export default mongoose.model("Registration", registrationSchema);
