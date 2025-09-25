// server.js
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const multer = require("multer");
const path = require("path");

const app = express();
const PORT = 4000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Ensure uploads folder exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

// Multer setup for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname),
});
const upload = multer({ storage });

// JSON files paths
const submissionsFile = path.join(__dirname, "submissions.json");
const usersFile = path.join(__dirname, "users.json");

// Ensure JSON files exist
if (!fs.existsSync(submissionsFile)) fs.writeFileSync(submissionsFile, "[]");
if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, "[]");

// ------------------- Routes ------------------- //

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "OK" });
});

// ------------------- Quiz ------------------- //
app.get("/api/quiz", (req, res) => {
  const quiz = [
    {
      id: 1,
      question: "Which item is NOT recyclable?",
      options: ["Plastic Bottle", "Aluminium Can", "Glass Jar", "Used Tissue"],
      answer: 3
    },
    {
      id: 2,
      question: "What action reduces carbon footprint?",
      options: ["Planting trees", "Burning trash", "Using plastic bags", "Leaving lights on"],
      answer: 0
    }
  ];
  res.json(quiz);
});

// ------------------- Submissions ------------------- //

// Get all submissions
app.get("/api/submissions", (req, res) => {
  const submissions = JSON.parse(fs.readFileSync(submissionsFile, "utf-8"));
  res.json(submissions);
});

// Upload new submission
app.post("/api/submit", upload.single("photo"), (req, res) => {
  const { name, mission } = req.body;
  if (!name || !mission) return res.status(400).json({ error: "Name & mission required" });

  const submissions = JSON.parse(fs.readFileSync(submissionsFile, "utf-8"));
  const newSubmission = {
    id: Date.now(),
    name,
    mission,
    photo: req.file ? `/${req.file.path.replace(/\\/g, "/")}` : null
  };
  submissions.push(newSubmission);
  fs.writeFileSync(submissionsFile, JSON.stringify(submissions, null, 2));
  res.json(newSubmission);
});

// ------------------- Leaderboard & XP ------------------- //

// Get leaderboard
app.get("/api/leaderboard", (req, res) => {
  const users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));
  users.sort((a, b) => (b.xp || 0) - (a.xp || 0));
  res.json(users);
});

// Update XP
app.post("/api/updateXP", (req, res) => {
  const { name, xp } = req.body;
  if (!name || xp === undefined) return res.status(400).json({ error: "Name & XP required" });

  let users = JSON.parse(fs.readFileSync(usersFile, "utf-8"));
  let user = users.find(u => u.name === name);
  if (user) {
    user.xp = (user.xp || 0) + xp;
  } else {
    user = { name, xp };
    users.push(user);
  }
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  res.json(user);
});

// ------------------- Start Server ------------------- //
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
