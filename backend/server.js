import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import sqlite3 from "sqlite3";
import nodemailer from "nodemailer";
import fs from "fs";
import path from "path";

dotenv.config();

const app = express();

if (process.env.NODE_ENV === "production" || process.env.TRUST_PROXY === "1") {
  app.set("trust proxy", 1);
}

app.disable("x-powered-by");

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

/** Comma-separated list in FRONTEND_ORIGIN, e.g. https://pehchaancareers.in,https://www.pehchaancareers.in */
function parseAllowedOrigins() {
  const raw = String(process.env.FRONTEND_ORIGIN || "").trim();
  if (!raw) return null;
  const list = raw
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);
  return list.length ? list : null;
}

const allowedOrigins = parseAllowedOrigins();

app.use(
  cors({
    origin(origin, callback) {
      if (!allowedOrigins) {
        return callback(null, true);
      }
      if (!origin) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
    maxAge: 86400,
  })
);

app.use(express.json({ limit: "64kb" }));

const skipOptions = (req) => req.method === "OPTIONS";

const apiGeneralLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => skipOptions(req) || req.path === "/health",
  message: { message: "Too many requests. Please try again later." },
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipOptions,
  message: { message: "Too many OTP requests from this network. Please wait and try again." },
});

const otpVerifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipOptions,
  message: { message: "Too many verification attempts. Please wait and try again." },
});

const formLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
  skip: skipOptions,
  message: { message: "Too many submissions. Please try again later." },
});

app.use("/api", apiGeneralLimiter);

const dbDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });
const dbPath = path.join(dbDir, "pehchaan.db");
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channel TEXT NOT NULL,
      target TEXT NOT NULL,
      otp TEXT NOT NULL,
      verified INTEGER DEFAULT 0,
      expires_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS assessment_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      qualification TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )
  `);
  db.run(`
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      current_qualification TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at INTEGER NOT NULL
    )
  `);
});

const smtpReady =
  !!process.env.SMTP_HOST &&
  !!process.env.SMTP_PORT &&
  !!process.env.SMTP_USER &&
  !!process.env.SMTP_PASS;
const smtpPassword = String(process.env.SMTP_PASS || "").replace(/\s+/g, "");
const transporter = smtpReady
  ? nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: smtpPassword,
      },
    })
  : null;

function generateOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function normalizePhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  if (digits.length !== 10) return null;
  return `+91${digits}`;
}

function runQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function getQuery(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

app.get("/api/health", (_, res) => {
  res.json({ ok: true });
});

app.post("/api/otp/send-phone", otpLimiter, async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    if (!phone) return res.status(400).json({ message: "Enter a valid 10-digit mobile number." });

    const otp = generateOtp();
    const now = Date.now();
    const expiresAt = now + 5 * 60 * 1000;

    await runQuery(
      `INSERT INTO otp_codes (channel, target, otp, expires_at, created_at) VALUES (?, ?, ?, ?, ?)`,
      ["phone", phone, otp, expiresAt, now]
    );
    res.json({
      message: `Mobile OTP generated in demo mode. OTP: ${otp}`,
    });
  } catch (error) {
    res.status(500).json({ message: `Could not send mobile OTP. ${String(error.message || "")}` });
  }
});

app.post("/api/otp/verify-phone", otpVerifyLimiter, async (req, res) => {
  try {
    const phone = normalizePhone(req.body.phone);
    const otp = String(req.body.otp || "").trim();
    if (!phone || !otp) return res.status(400).json({ message: "Phone and OTP are required." });

    const row = await getQuery(
      `SELECT * FROM otp_codes WHERE channel = ? AND target = ? AND otp = ? ORDER BY id DESC LIMIT 1`,
      ["phone", phone, otp]
    );
    if (!row) return res.status(400).json({ message: "Invalid OTP." });
    if (Date.now() > row.expires_at) return res.status(400).json({ message: "OTP has expired." });

    await runQuery(`UPDATE otp_codes SET verified = 1 WHERE id = ?`, [row.id]);
    res.json({ message: "Mobile OTP verified." });
  } catch (error) {
    res.status(500).json({ message: "Could not verify mobile OTP." });
  }
});

app.post("/api/otp/send-email", otpLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    if (!email.includes("@")) return res.status(400).json({ message: "Enter a valid email address." });
    const otp = generateOtp();
    const now = Date.now();
    const expiresAt = now + 5 * 60 * 1000;

    await runQuery(
      `INSERT INTO otp_codes (channel, target, otp, expires_at, created_at) VALUES (?, ?, ?, ?, ?)`,
      ["email", email, otp, expiresAt, now]
    );

    if (!transporter) {
      return res.json({
        message: `Email OTP generated in fallback mode. OTP: ${otp}`,
      });
    }

    try {
      const sendMailPromise = transporter.sendMail({
        from: process.env.OTP_EMAIL_FROM || process.env.SMTP_USER,
        to: email,
        subject: "Pehchaan Careers OTP Verification",
        text: `Your OTP is ${otp}. It is valid for 5 minutes.`,
      });
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error("SMTP timeout after 5 seconds")), 5000);
      });
      await Promise.race([sendMailPromise, timeoutPromise]);
      return res.json({ message: "Email OTP sent successfully." });
    } catch (sendError) {
      return res.json({
        message: `Email delivery timed out. Use fallback OTP: ${otp}`,
      });
    }
  } catch (error) {
    res.status(500).json({ message: `Could not send email OTP. ${String(error.message || "")}` });
  }
});

app.post("/api/otp/verify-email", otpVerifyLimiter, async (req, res) => {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const otp = String(req.body.otp || "").trim();
    if (!email || !otp) return res.status(400).json({ message: "Email and OTP are required." });

    const row = await getQuery(
      `SELECT * FROM otp_codes WHERE channel = ? AND target = ? AND otp = ? ORDER BY id DESC LIMIT 1`,
      ["email", email, otp]
    );
    if (!row) return res.status(400).json({ message: "Invalid OTP." });
    if (Date.now() > row.expires_at) return res.status(400).json({ message: "OTP has expired." });

    await runQuery(`UPDATE otp_codes SET verified = 1 WHERE id = ?`, [row.id]);
    res.json({ message: "Email OTP verified." });
  } catch (error) {
    res.status(500).json({ message: "Could not verify email OTP." });
  }
});

app.post("/api/assessment/submit", formLimiter, async (req, res) => {
  try {
    const { full_name, city, state, phone, email, qualification } = req.body;
    if (!full_name || !city || !state || !phone || !email || !qualification) {
      return res.status(400).json({ message: "All assessment fields are required." });
    }

    await runQuery(
      `INSERT INTO assessment_submissions (full_name, city, state, phone, email, qualification, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [full_name, city, state, phone, email, qualification, Date.now()]
    );

    if (process.env.GOOGLE_SHEET_WEBHOOK_URL) {
      const sheetPayload = {
        source: "assessment_form",
        submitted_at_iso: new Date().toISOString(),
        full_name,
        city,
        state,
        phone,
        email,
        qualification,
      };
      fetch(process.env.GOOGLE_SHEET_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sheetPayload),
      }).catch(() => null);
    }

    res.json({ message: "Assessment details saved." });
  } catch (error) {
    res.status(500).json({ message: "Could not save assessment details." });
  }
});

app.post("/api/contact/submit", formLimiter, async (req, res) => {
  try {
    const { name, email, phone, city, state, current_qualification, message } = req.body;
    if (!name || !email || !city || !state || !current_qualification || !message) {
      return res.status(400).json({ message: "All required contact fields must be filled." });
    }

    await runQuery(
      `INSERT INTO contact_submissions (name, email, phone, city, state, current_qualification, message, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, phone || "", city, state, current_qualification, message, Date.now()]
    );

    if (process.env.GOOGLE_SHEET_WEBHOOK_URL) {
      const sheetPayload = {
        source: "contact_form",
        submitted_at_iso: new Date().toISOString(),
        name,
        email,
        phone: phone || "",
        city,
        state,
        current_qualification,
        message,
      };
      // This server's disk is temporary, so the Sheet is the real record: never report success without it.
      const saved = await fetch(process.env.GOOGLE_SHEET_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(sheetPayload),
        signal: AbortSignal.timeout(20000),
      }).then((r) => r.ok, () => false);
      if (!saved) {
        console.error("Contact form: Google Sheet did not accept the row");
        return res.status(502).json({ message: "We could not save your message just now." });
      }
    } else {
      console.warn("Contact form: GOOGLE_SHEET_WEBHOOK_URL is not set, so leads are kept only on temporary disk");
    }

    res.json({ message: "Thank you. We have your message and will write back soon." });
  } catch (error) {
    res.status(500).json({ message: "Could not submit contact form." });
  }
});

const port = Number(process.env.PORT || 8787);
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Pehchaan backend running on port ${port}`);
});
