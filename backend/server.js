/**
 * StudyScroll API — Express backend
 *
 * Runs with an in-memory mock dataset out of the box (no setup required).
 * To connect real MySQL storage: set DB_* variables in .env (see .env.example),
 * apply schema.sql to your database, then set USE_MYSQL=true.
 */
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const USE_MYSQL = process.env.USE_MYSQL === "true";
let pool = null;
if (USE_MYSQL) {
  const mysql = require("mysql2/promise");
  pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "studyscroll",
    waitForConnections: true,
    connectionLimit: 10,
  });
}

/* ------------------------- Mock data (fallback) ------------------------- */
const teachers = [
  { id: "t1", name: "Priya Nathan", expertise: ["Algebra", "Calculus", "SAT Math"], students: 1240, rating: 4.9, videos: 86, verified: true },
  { id: "t2", name: "Marcus Webb", expertise: ["Robotics", "Arduino", "Physics"], students: 860, rating: 4.8, videos: 54, verified: true },
  { id: "t3", name: "Dr. Amara Osei", expertise: ["Organic Chemistry", "Biology"], students: 2100, rating: 5.0, videos: 132, verified: true },
];

let videos = [
  { id: 1, title: "Why negative × negative = positive", teacherId: "t1", subject: "Math", grade: "Grade 9-10", likes: 2840, comments: 96, description: "A number-line trick that makes sign rules click instantly." },
  { id: 2, title: "Building a line-following robot in 90 seconds", teacherId: "t2", subject: "Robotics", grade: "Grade 11-12", likes: 5210, comments: 210, description: "IR sensors + a simple if/else loop." },
];

let users = [
  { id: "u1", name: "Jordan Alvarez", bio: "Grade 11 student.", expertiseTags: ["Math", "STEM", "Robotics"], videosUploaded: 12, hoursLearned: 62.4 },
];

let bookmarks = { u1: [1] };
let playlists = [{ id: 1, userId: "u1", name: "SAT Math Sprint", exam: "SAT — March", videoIds: [1] }];

/* ------------------------------- Routes --------------------------------- */

// GET /api/videos — home feed
app.get("/api/videos", async (req, res) => {
  if (USE_MYSQL) {
    const [rows] = await pool.query(
      `SELECT v.*, t.name AS teacher_name, t.verified AS teacher_verified
       FROM videos v JOIN teachers t ON v.teacher_id = t.id
       ORDER BY v.created_at DESC`
    );
    return res.json(rows);
  }
  res.json(videos.map(v => ({ ...v, teacher: teachers.find(t => t.id === v.teacherId) })));
});

// GET /api/videos/:id
app.get("/api/videos/:id", async (req, res) => {
  const v = videos.find(v => v.id === Number(req.params.id));
  if (!v) return res.status(404).json({ error: "Video not found" });
  res.json({ ...v, teacher: teachers.find(t => t.id === v.teacherId) });
});

// POST /api/videos — upload a lesson
app.post("/api/videos", async (req, res) => {
  const { title, subject, grade, description, teacherId } = req.body;
  if (!title || !subject || !grade) {
    return res.status(400).json({ error: "title, subject, and grade are required" });
  }
  const newVideo = {
    id: videos.length ? Math.max(...videos.map(v => v.id)) + 1 : 1,
    title, subject, grade, description: description || "",
    teacherId: teacherId || "t1", likes: 0, comments: 0,
  };
  videos.push(newVideo);
  res.status(201).json(newVideo);
});

// GET /api/teachers/:id — teacher profile / "hire teacher" panel
app.get("/api/teachers/:id", (req, res) => {
  const t = teachers.find(t => t.id === req.params.id);
  if (!t) return res.status(404).json({ error: "Teacher not found" });
  res.json(t);
});

// POST /api/teachers/:id/hire — request tutoring
app.post("/api/teachers/:id/hire", (req, res) => {
  const t = teachers.find(t => t.id === req.params.id);
  if (!t) return res.status(404).json({ error: "Teacher not found" });
  res.json({ status: "requested", message: `Tutoring request sent to ${t.name}` });
});

// GET/POST /api/users/:id/bookmarks
app.get("/api/users/:id/bookmarks", (req, res) => {
  const ids = bookmarks[req.params.id] || [];
  res.json(videos.filter(v => ids.includes(v.id)));
});
app.post("/api/users/:id/bookmarks/:videoId", (req, res) => {
  const uid = req.params.id, vid = Number(req.params.videoId);
  bookmarks[uid] = bookmarks[uid] || [];
  if (!bookmarks[uid].includes(vid)) bookmarks[uid].push(vid);
  res.json({ bookmarks: bookmarks[uid] });
});
app.delete("/api/users/:id/bookmarks/:videoId", (req, res) => {
  const uid = req.params.id, vid = Number(req.params.videoId);
  bookmarks[uid] = (bookmarks[uid] || []).filter(id => id !== vid);
  res.json({ bookmarks: bookmarks[uid] });
});

// GET /api/users/:id/progress
app.get("/api/users/:id/progress", (req, res) => {
  res.json({
    hoursLearned: 62.4, videosWatched: 184, streakDays: 9,
    bySubject: [
      { subject: "Math", hours: 18.4, pct: 82 },
      { subject: "Robotics", hours: 9.1, pct: 54 },
      { subject: "Biology", hours: 12.6, pct: 68 },
    ],
  });
});

// GET/POST /api/users/:id/playlists
app.get("/api/users/:id/playlists", (req, res) => {
  res.json(playlists.filter(p => p.userId === req.params.id));
});
app.post("/api/users/:id/playlists", (req, res) => {
  const { name, exam } = req.body;
  const p = { id: Date.now(), userId: req.params.id, name, exam: exam || "Custom collection", videoIds: [] };
  playlists.push(p);
  res.status(201).json(p);
});

// GET/PUT /api/users/:id — profile
app.get("/api/users/:id", (req, res) => {
  const u = users.find(u => u.id === req.params.id);
  if (!u) return res.status(404).json({ error: "User not found" });
  res.json(u);
});
app.put("/api/users/:id", (req, res) => {
  const u = users.find(u => u.id === req.params.id);
  if (!u) return res.status(404).json({ error: "User not found" });
  Object.assign(u, req.body);
  res.json(u);
});

app.get("/api/health", (req, res) => res.json({ ok: true, mysql: USE_MYSQL }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`StudyScroll API running on http://localhost:${PORT}`));
