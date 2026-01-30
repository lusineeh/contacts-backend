const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3000;
const JWT_SECRET = "dev_secret";

const DB_PATH = path.join(__dirname, "db", "data.json");

// helpers
function readDB() {
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function makeId(prefix) {
  return `${prefix}_${Date.now()}`;
}

function auth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token" });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
}

// health check
app.get("/health", (req, res) => {
  res.json({ ok: true });
});

// register
app.post("/api/auth/register", async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password)
    return res.status(400).json({ message: "Missing fields" });

  const db = readDB();
  if (db.users.find(u => u.username === username))
    return res.status(409).json({ message: "User exists" });

  const passwordHash = await bcrypt.hash(password, 10);
  db.users.push({ id: makeId("user"), username, passwordHash });
  writeDB(db);

  res.json({ message: "Registered" });
});

// login
app.post("/api/auth/login", async (req, res) => {
  const { username, password } = req.body;
  const db = readDB();
  const user = db.users.find(u => u.username === username);
  if (!user) return res.status(401).json({ message: "Invalid credentials" });

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) return res.status(401).json({ message: "Invalid credentials" });

  const token = jwt.sign({ userId: user.id }, JWT_SECRET);
  res.json({ token });
});

// create contact
app.post("/api/contacts", auth, (req, res) => {
  const { name, email, phone } = req.body;
  if (!name) return res.status(400).json({ message: "Name required" });

  const db = readDB();
  const contact = {
    id: makeId("contact"),
    ownerId: req.userId,
    name,
    email: email || "",
    phone: phone || ""
  };

  db.contacts.push(contact);
  writeDB(db);
  res.json(contact);
});

// list contacts
app.get("/api/contacts", auth, (req, res) => {
  const db = readDB();
  res.json(db.contacts.filter(c => c.ownerId === req.userId));
});

// edit contact
app.put("/api/contacts/:id", auth, (req, res) => {
  const db = readDB();
  const contact = db.contacts.find(c => c.id === req.params.id);
  if (!contact) return res.status(404).json({ message: "Not found" });
  if (contact.ownerId !== req.userId)
    return res.status(403).json({ message: "Forbidden" });

  Object.assign(contact, req.body);
  writeDB(db);
  res.json(contact);
});

// start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
