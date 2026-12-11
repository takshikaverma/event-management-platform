import express from "express";
import slugify from "slugify";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/public/:slug", async (req, res) => {
  const event = await Event.findOne({ slug: req.params.slug, status: "published" })
    .populate("organization", "name logo description");
  if (!event) return res.status(404).json({ message: "Event not found" });
  const registrations = await Registration.countDocuments({ event: event._id, status: "registered" });
  const tickets = event.tickets.map(t => ({
    ...t.toObject(),
    registered: 0
  }));
  for (const ticket of tickets) {
    ticket.registered = await Registration.countDocuments({ event: event._id, ticket: ticket._id, status: "registered" });
  }
  res.json({
    ...event.toObject(),
    tickets,
    remainingSeats: Math.max(0, event.maxRegistrations - registrations)
  });
});

// Organizer routes
router.use(protect);

router.get("/", async (req, res) => {
  const events = await Event.find({ organization: req.organizationId }).sort({ createdAt: -1 });
  res.json(events);
});

router.post("/", async (req, res) => {
  try {
    const { name, ...rest } = req.body;
    if (!name || !rest.date) return res.status(400).json({ message: "Event name and date are required" });
    const baseSlug = slugify(name, { lower: true, strict: true }) || "event";
    const slug = `${baseSlug}-${Date.now().toString(36)}`;
    const event = await Event.create({
      ...rest, name, slug, organization: req.organizationId,
      contactEmail: rest.contactEmail || ""
    });
    res.status(201).json(event);
  } catch (error) {
    res.status(400).json({ message: error.message || "Could not create event" });
  }
});

router.get("/:id", async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organization: req.organizationId });
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json(event);
});

router.put("/:id", async (req, res) => {
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, organization: req.organizationId },
    { $set: req.body },
    { new: true, runValidators: true }
  );
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json(event);
});

router.patch("/:id/publish", async (req, res) => {
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, organization: req.organizationId },
    { status: req.body.status === "published" ? "published" : "draft" },
    { new: true }
  );
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json(event);
});

router.patch("/:id/close", async (req, res) => {
  const event = await Event.findOneAndUpdate(
    { _id: req.params.id, organization: req.organizationId },
    { registrationOpen: false },
    { new: true }
  );
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json(event);
});

router.delete("/:id", async (req, res) => {
  const event = await Event.findOneAndDelete({ _id: req.params.id, organization: req.organizationId });
  if (!event) return res.status(404).json({ message: "Event not found" });
  await Registration.deleteMany({ event: event._id, organization: req.organizationId });
  res.json({ message: "Event deleted" });
});

router.get("/:id/participants", async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organization: req.organizationId });
  if (!event) return res.status(404).json({ message: "Event not found" });
  const participants = await Registration.find({ event: event._id }).sort({ createdAt: -1 });
  res.json(participants);
});

router.get("/:id/stats", async (req, res) => {
  const event = await Event.findOne({ _id: req.params.id, organization: req.organizationId });
  if (!event) return res.status(404).json({ message: "Event not found" });
  const total = await Registration.countDocuments({ event: event._id, status: "registered" });
  const byTicket = await Registration.aggregate([
    { $match: { event: event._id, status: "registered" } },
    { $group: { _id: "$ticket", count: { $sum: 1 } } }
  ]);
  res.json({ total, remainingSeats: Math.max(0, event.maxRegistrations - total), byTicket });
});

export default router;
