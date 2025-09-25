// server.js
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const PORT = process.env.PORT || 4000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(__dirname, 'uploads');

// Ensure directories exist
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Helper: read/write JSON file (synchronous for simplicity)
function readJson(filename, defaultData) {
  const file = path.join(DATA_DIR, filename);
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultData, null, 2));
    return defaultData;
  }
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (err) {
    console.error('Error reading JSON', file, err);
    return defaultData;
  }
}
function writeJson(filename, data) {
  const file = path.join(DATA_DIR, filename);
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Sample initial data files
readJson('users.json', [
  { id: 'user-1', name: 'Demo Student', role: 'Student', xp: 50, avatar: 'sapling' },
  { id: 'user-2', name: 'Demo Teacher', role: 'Teacher', xp: 120, avatar: 'river-dolphin' }
]);
readJson('leaderboard.json', [
  { id: 'user-2', name: 'Demo Teacher', xp: 120 },
  { id: 'user-1', name: 'Demo Student', xp: 50 }
]);
readJson('submissions.json', []);

// Multer setup for uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const safe = file.originalname.replace(/\s+/g, '_').replace(/[^\w.-]/g, '');
    cb(null, Date.now() + '-' + safe);
  }
});
const upload = multer({ storage });

// ===== Routes =====

// Health
app.get('/api/health', (req, res) => res.json({ ok: true, service: 'ecotwin-backend' }));

// Leaderboard
app.get('/api/leaderboard', (req, res) => {
  const data = readJson('leaderboard.json', []);
  res.json(data);
});

// Get user (simple)
app.get('/api/user/:id', (req, res) => {
  const users = readJson('users.json', []);
  const user = users.find(u => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// Submit mission (photo upload)
app.post('/api/submit', upload.single('photo'), (req, res) => {
  try {
    const { userId, title = 'Mission submission', note = '' } = req.body;
    if (!userId) return res.status(400).json({ error: 'userId required' });
    if (!req.file) return res.status(400).json({ error: 'photo file required' });

    const submissions = readJson('submissions.json', []);
    const newEntry = {
      id: 'sub-' + Date.now(),
      userId,
      title,
      note,
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`,
      approved: false,
      createdAt: new Date().toISOString()
    };
    submissions.push(newEntry);
    writeJson('submissions.json', submissions);

    return res.json({ ok: true, submission: newEntry });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// List submissions (for teacher/admin)
app.get('/api/submissions', (req, res) => {
  const submissions = readJson('submissions.json', []);
  res.json(submissions);
});

// Approve a submission (awards XP)
app.post('/api/approve', (req, res) => {
  const { submissionId, approverId, xp = 10 } = req.body;
  if (!submissionId || !approverId) return res.status(400).json({ error: 'submissionId and approverId required' });

  const submissions = readJson('submissions.json', []);
  const sub = submissions.find(s => s.id === submissionId);
  if (!sub) return res.status(404).json({ error: 'Submission not found' });
  if (sub.approved) return res.status(400).json({ error: 'Already approved' });

  // mark approved
  sub.approved = true;
  sub.approvedBy = approverId;
  sub.approvedAt = new Date().toISOString();
  writeJson('submissions.json', submissions);

  // award XP to user and update leaderboard/users
  const users = readJson('users.json', []);
  const user = users.find(u => u.id === sub.userId);
  if (user) {
    user.xp = (user.xp || 0) + Number(xp);
    writeJson('users.json', users);
  }

  // update leaderboard (simple sort)
  const leaderboard = readJson('leaderboard.json', []);
  const lbIndex = leaderboard.findIndex(l => l.id === sub.userId);
  const entry = { id: sub.userId, name: (user && user.name) || 'Unknown', xp: user ? user.xp : Number(xp) };
  if (lbIndex >= 0) leaderboard[lbIndex] = entry;
  else leaderboard.push(entry);
  leaderboard.sort((a, b) => b.xp - a.xp);
  writeJson('leaderboard.json', leaderboard);

  res.json({ ok: true, submission: sub, user });
});

// Serve uploads and (later) frontend build files
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.static(path.join(__dirname, 'frontend_build'))); // if you copy frontend build here

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});



// POST /api/approve
app.post("/api/approve", express.json(), (req, res) => {
  const { submissionId, xp } = req.body;

  const submissionsPath = path.join(__dirname, "data/submissions.json");
  const usersPath = path.join(__dirname, "data/users.json");

  const submissions = JSON.parse(fs.readFileSync(submissionsPath));
  const users = JSON.parse(fs.readFileSync(usersPath));

  const submission = submissions.find((s) => s.id === submissionId);
  if (!submission) return res.json({ ok: false, error: "Submission not found" });

  submission.approved = true;

  // Add XP to user
  const user = users.find((u) => u.id === submission.userId);
  if (user) user.xp = (user.xp || 0) + xp;

  fs.writeFileSync(submissionsPath, JSON.stringify(submissions, null, 2));
  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));

  res.json({ ok: true, submission, user });
});


const quizPath = path.join(__dirname, "data/quiz.json");

app.get("/api/quiz", (req, res) => {
  const quiz = JSON.parse(fs.readFileSync(quizPath));
  res.json(quiz);
});






const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir);

const usersFile = path.join(dataDir, 'users.json');
const submissionsFile = path.join(dataDir, 'submissions.json');

if (!fs.existsSync(usersFile)) fs.writeFileSync(usersFile, '[]');
if (!fs.existsSync(submissionsFile)) fs.writeFileSync(submissionsFile, '[]');


app.post("/api/updateXP", (req, res) => {
  const { name, xp } = req.body;

  let users = JSON.parse(fs.readFileSync(usersFile));
  let user = users.find((u) => u.name === name);

  if (user) {
    user.xp += xp;
  } else {
    user = { name, xp };
    users.push(user);
  }

  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
  res.json({ success: true, user });
});

app.get("/api/leaderboard", (req, res) => {
  const users = JSON.parse(fs.readFileSync(usersFile));
  // Sort descending by xp
  users.sort((a, b) => b.xp - a.xp);
  res.json(users);
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));


const quizFile = path.join(dataDir, "quiz.json");

// // ensure quiz.json exists
// if (!fs.existsSync(quizFile)) fs.writeFileSync(quizFile, "[]");

// // GET /api/quiz
// app.get("/api/quiz", (req, res) => {
//   try {
//     const quiz = JSON.parse(fs.readFileSync(quizFile, "utf8"));
//     res.json(quiz);
//   } catch (err) {
//     console.error("Quiz read error:", err);
//     res.status(500).json([]);
//   }
// });
