const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

// Inline schemas to avoid import issues
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ["need_help", "can_help", "both", "banned"], default: "both" },
  isAdmin: { type: Boolean, default: false },
  location: { type: String, default: "" },
  skills: [String],
  trustScore: { type: Number, default: 0 },
  contributions: { type: Number, default: 0 },
  badges: [String],
  avatar: { type: String, default: "" },
  onboarded: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

const requestSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, default: "Other" },
  urgency: { type: String, enum: ["Low", "Medium", "High"], default: "Medium" },
  tags: [String],
  status: { type: String, enum: ["Open", "Solved"], default: "Open" },
  requester: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  helpers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
  aiSummary: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);
const Request = mongoose.model("Request", requestSchema);

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB");

    // Clear existing data
    await User.deleteMany({});
    await Request.deleteMany({});
    console.log("🗑️  Cleared existing users and requests");

    const hashedPassword = await bcrypt.hash("password123", 10);

    // Create users
    const ayesha = await User.create({
      name: "Ayesha Khan",
      email: "ayesha@helphub.ai",
      password: hashedPassword,
      role: "both",
      location: "Karachi",
      skills: ["Figma", "UI/UX", "HTML/CSS", "Career Guidance"],
      trustScore: 100,
      contributions: 35,
      badges: ["Design Ally", "Fast Responder", "Top Mentor"],
      onboarded: true,
    });

    const hassan = await User.create({
      name: "Hassan Ali",
      email: "hassan@helphub.ai",
      password: hashedPassword,
      role: "can_help",
      location: "Lahore",
      skills: ["JavaScript", "React", "Git/GitHub"],
      trustScore: 88,
      contributions: 24,
      badges: ["Code Rescuer", "Bug Hunter"],
      onboarded: true,
    });

    const sara = await User.create({
      name: "Sara Noor",
      email: "sara@helphub.ai",
      password: hashedPassword,
      role: "both",
      location: "Remote",
      skills: ["Python", "Data Analysis"],
      trustScore: 74,
      contributions: 11,
      badges: ["Community Voice"],
      onboarded: true,
    });

    const admin = await User.create({
      name: "Admin User",
      email: "admin@helphub.ai",
      password: hashedPassword,
      role: "both",
      location: "Karachi",
      skills: ["Management"],
      trustScore: 0,
      contributions: 0,
      badges: [],
      isAdmin: true,
      onboarded: true,
    });

    console.log("👥 Created 4 users");

    // Create requests
    await Request.create([
      {
        title: "Need help",
        description: "helpn needed",
        category: "Web Development",
        urgency: "High",
        tags: ["HTML/CSS", "JavaScript"],
        status: "Solved",
        requester: ayesha._id,
        helpers: [hassan._id],
        aiSummary:
          "Web Development request with high urgency. Best suited for members with relevant expertise.",
      },
      {
        title: "Need help making my portfolio responsive before demo day",
        description:
          "My HTML/CSS portfolio breaks on tablets and I need layout guidance before tomorrow evening.",
        category: "Web Development",
        urgency: "High",
        tags: ["HTML/CSS", "Responsive", "Portfolio"],
        status: "Solved",
        requester: sara._id,
        helpers: [ayesha._id],
        aiSummary:
          "Responsive layout issue with a short deadline. Best helpers are frontend mentors comfortable with CSS grids and media queries.",
      },
      {
        title: "Looking for Figma feedback on a volunteer event poster",
        description:
          "I have a draft poster for a campus community event and want sharper hierarchy, spacing, and CTA copy.",
        category: "Design",
        urgency: "Medium",
        tags: ["Figma", "Poster", "Design Review"],
        status: "Open",
        requester: ayesha._id,
        helpers: [hassan._id],
        aiSummary:
          "A visual design critique request where feedback on hierarchy, spacing, and messaging would create the most value.",
      },
      {
        title: "Need mock interview support for internship applications",
        description:
          "Applying to frontend internships and need someone to practice behavioral and technical interview questions with me.",
        category: "Career",
        urgency: "Low",
        tags: ["Interview Prep", "Career", "Frontend"],
        status: "Solved",
        requester: sara._id,
        helpers: [ayesha._id, hassan._id],
        aiSummary:
          "Career coaching request focused on confidence-building, behavioral answers, and entry-level frontend interviews.",
      },
    ]);

    console.log("📋 Created 4 sample requests");

    console.log("\n🎉 Seed complete! Demo credentials:");
    console.log("─────────────────────────────────────");
    console.log("👤 Ayesha Khan   → ayesha@helphub.ai  / password123");
    console.log("👤 Hassan Ali    → hassan@helphub.ai  / password123");
    console.log("👤 Sara Noor     → sara@helphub.ai    / password123");
    console.log("👤 Admin         → admin@helphub.ai   / password123");
    console.log("─────────────────────────────────────");

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();