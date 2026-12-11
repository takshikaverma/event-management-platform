import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Organization from "../models/Organization.js";
import protect from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password, logo, description } = req.body;
    if (!name || !email || !phone || !password) {
      return res.status(400).json({ message: "Name, email, phone and password are required" });
    }
    if (password.length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
    const exists = await Organization.findOne({ email });
    if (exists) return res.status(409).json({ message: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 12);
    const organization = await Organization.create({
      name, email, phone, password: hashedPassword, logo, description
    });
    const token = jwt.sign({ organizationId: organization._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({
      token,
      organization: { id: organization._id, name: organization.name, email: organization.email }
    });
  } catch (error) {
    res.status(500).json({ message: "Could not register organization" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const organization = await Organization.findOne({ email }).select("+password");
    if (!organization || !(await bcrypt.compare(password || "", organization.password))) {
      return res.status(401).json({ message: "Invalid email or password" });
    }
    if (!organization.isActive) return res.status(403).json({ message: "Organization is inactive" });
    const token = jwt.sign({ organizationId: organization._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({
      token,
      organization: { id: organization._id, name: organization.name, email: organization.email }
    });
  } catch {
    res.status(500).json({ message: "Login failed" });
  }
});

router.get("/me", protect, async (req, res) => {
  const organization = await Organization.findById(req.organizationId).select("-password");
  if (!organization) return res.status(404).json({ message: "Organization not found" });
  res.json(organization);
});

export default router;
