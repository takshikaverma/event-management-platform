import mongoose from "mongoose";

const fieldSchema = new mongoose.Schema({
  label: { type: String, required: true },
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ["text", "textarea", "email", "phone", "number", "dropdown", "radio", "checkbox", "date"],
    default: "text"
  },
  required: { type: Boolean, default: false },
  options: [{ type: String }]
}, { _id: true });

const sectionSchema = new mongoose.Schema({
  title: { type: String, default: "" },
  type: { type: String, default: "content" },
  content: { type: String, default: "" },
  image: { type: String, default: "" },
  visible: { type: Boolean, default: true }
}, { _id: true });

const ticketSchema = new mongoose.Schema({
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  registrationStart: Date,
  registrationEnd: Date
}, { _id: true });

const eventSchema = new mongoose.Schema({
  organization: { type: mongoose.Schema.Types.ObjectId, ref: "Organization", required: true, index: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true },
  description: { type: String, default: "" },
  category: { type: String, default: "" },
  date: { type: Date, required: true },
  startTime: String,
  endTime: String,
  venue: String,
  mode: { type: String, enum: ["online", "offline"], default: "offline" },
  organizerName: String,
  contactEmail: String,
  banner: String,
  eventLogo: String,
  status: { type: String, enum: ["draft", "published", "cancelled"], default: "draft" },
  registrationOpen: { type: Boolean, default: true },
  maxRegistrations: { type: Number, default: 100 },
  sections: { type: [sectionSchema], default: [] },
  formFields: {
    type: [fieldSchema],
    default: [
      { label: "Full name", name: "fullName", type: "text", required: true },
      { label: "Email", name: "email", type: "email", required: true }
    ]
  },
  tickets: { type: [ticketSchema], default: [{ name: "General", quantity: 100 }] },
  theme: {
    primaryColor: { type: String, default: "#2457d6" },
    fontFamily: { type: String, default: "Arial" }
  }
}, { timestamps: true });

export default mongoose.model("Event", eventSchema);
