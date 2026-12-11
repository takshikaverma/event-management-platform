import express from "express";
import crypto from "crypto";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/public/:slug", async (req, res) => {
  try {
    const event = await Event.findOne({ slug: req.params.slug, status: "published" });
    if (!event) return res.status(404).json({ message: "Event not found" });
    if (!event.registrationOpen) return res.status(400).json({ message: "Registrations are closed" });

    const now = new Date();
    if (now > new Date(event.date)) return res.status(400).json({ message: "This event has ended" });

    const { ticketId, answers = {} } = req.body;
    const ticket = event.tickets.id(ticketId);
    if (!ticket) return res.status(400).json({ message: "Choose a valid ticket category" });

    const total = await Registration.countDocuments({ event: event._id, status: "registered" });
    const ticketCount = await Registration.countDocuments({ event: event._id, ticket: ticket._id, status: "registered" });
    if (total >= event.maxRegistrations || ticketCount >= ticket.quantity) {
      return res.status(400).json({ message: "No seats available for this ticket" });
    }

    for (const field of event.formFields) {
      const value = answers[field.name];
      if (field.required && (value === undefined || value === null || value === "")) {
        return res.status(400).json({ message: `${field.label} is required` });
      }
      if (field.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        return res.status(400).json({ message: `Enter a valid ${field.label}` });
      }
      if (field.type === "phone" && value && !/^[0-9+() -]{7,20}$/.test(value)) {
        return res.status(400).json({ message: `Enter a valid ${field.label}` });
      }
    }

    const emailField = event.formFields.find(f => f.type === "email");
    const nameField = event.formFields.find(f => /name/i.test(f.label));
    const phoneField = event.formFields.find(f => f.type === "phone");
    const registration = await Registration.create({
      event: event._id,
      organization: event.organization,
      ticket: ticket._id,
      registrationId: `REG-${crypto.randomBytes(4).toString("hex").toUpperCase()}`,
      attendeeName: nameField ? answers[nameField.name] || "" : "",
      attendeeEmail: emailField ? answers[emailField.name] || "" : "",
      attendeePhone: phoneField ? answers[phoneField.name] || "" : "",
      answers
    });
    res.status(201).json({
      message: "Registration successful",
      registrationId: registration.registrationId
    });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "You have already registered for this event" });
    res.status(500).json({ message: "Registration failed" });
  }
});

// CSV export for the authenticated event owner
router.get("/:eventId/export", protect, async (req, res) => {
  const event = await Event.findOne({ _id: req.params.eventId, organization: req.organizationId });
  if (!event) return res.status(404).json({ message: "Event not found" });
  const rows = await Registration.find({ event: event._id }).sort({ createdAt: -1 });
  const escape = value => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const csv = [
    ["Registration ID", "Name", "Email", "Phone", "Ticket", "Date"].map(escape).join(","),
    ...rows.map(r => [
      r.registrationId, r.attendeeName, r.attendeeEmail, r.attendeePhone,
      event.tickets.id(r.ticket)?.name || "", r.createdAt.toISOString()
    ].map(escape).join(","))
  ].join("\n");
  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", `attachment; filename="${event.slug}-participants.csv"`);
  res.send(csv);
});

export default router;
