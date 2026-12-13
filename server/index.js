import express from 'express';
import nodemailer from 'nodemailer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, hashPassword, verifyPassword } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3000);

const app = express();
app.use(express.json({ limit: '10mb' }));

// ── SSE Real-time Broadcast ──────────────────────────────────────
const sseClients = new Set();

function broadcast(scope = 'all', meta = {}) {
  const payload = JSON.stringify({ scope, meta, ts: Date.now() });
  for (const res of sseClients) {
    try {
      res.write(`event: sync\ndata: ${payload}\n\n`);
    } catch {
      sseClients.delete(res);
    }
  }
}

app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();
  res.write(`event: connected\ndata: ${JSON.stringify({ ok: true })}\n\n`);
  sseClients.add(res);

  const heartbeat = setInterval(() => {
    try {
      res.write(': ping\n\n');
    } catch {
      clearInterval(heartbeat);
      sseClients.delete(res);
    }
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    sseClients.delete(res);
  });
});

// ── Helpers ──────────────────────────────────────────────────────
function getAllFromTable(table, orderBy = '') {
  const rows = db.prepare(`SELECT data_json FROM ${table} ${orderBy}`).all();
  return rows.map((r) => JSON.parse(r.data_json));
}

function getUserById(id) {
  const row = db.prepare('SELECT data_json FROM users WHERE id = ?').get(id);
  return row ? JSON.parse(row.data_json) : null;
}

function getDriverById(id) {
  const row = db.prepare('SELECT data_json FROM drivers WHERE id = ?').get(id);
  return row ? JSON.parse(row.data_json) : null;
}

function getPoolById(id) {
  const row = db.prepare('SELECT data_json FROM pools WHERE id = ?').get(id);
  return row ? JSON.parse(row.data_json) : null;
}

function savePool(pool) {
  db.prepare('INSERT OR REPLACE INTO pools (id, host_id, status, data_json, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(pool.id, pool.hostId, pool.status, JSON.stringify(pool), pool.createdAt || new Date().toISOString());
}

function addNotification(notif) {
  db.prepare('INSERT OR REPLACE INTO notifications (id, user_id, data_json, timestamp) VALUES (?, ?, ?, ?)')
    .run(notif.id, notif.userId, JSON.stringify(notif), notif.timestamp);
}

function createSession(userId) {
  const token = crypto.randomBytes(24).toString('hex');
  db.prepare('INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)')
    .run(token, userId, new Date().toISOString());
  return token;
}

function getAuthUser(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  const sess = db.prepare('SELECT user_id FROM sessions WHERE token = ?').get(token);
  if (!sess) return null;
  return getUserById(sess.user_id);
}

function requireAuth(req, res) {
  const user = getAuthUser(req);
  if (!user) {
    res.status(401).json({ success: false, error: 'Authentication required. Please sign in.' });
    return null;
  }
  return user;
}

function getAllowedDomains() {
  const rows = db.prepare('SELECT domain FROM allowed_domains ORDER BY created_at ASC').all();
  return rows.map((r) => r.domain);
}

function isEmailAllowedForHost(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const domains = getAllowedDomains();
  if (domains.length === 0) return true;
  return domains.some((d) => normalized.endsWith(d.toLowerCase()));
}

function getUniversities() {
  return db.prepare('SELECT id, name, admin_id as adminId, created_at as createdAt FROM universities ORDER BY name ASC').all();
}

function getUniversityById(id) {
  return db.prepare('SELECT id, name, admin_id as adminId, created_at as createdAt FROM universities WHERE id = ?').get(id);
}

function getAdminUniversity(adminId) {
  return db.prepare('SELECT id, name, admin_id as adminId, created_at as createdAt FROM universities WHERE admin_id = ?').get(adminId);
}


function normalizePhoneKey(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}



async function sendEmailOtp(toEmail, code, purpose) {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) {
    return { configured: false };
  }
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  // Optional: Brevo HTTP API (port 443, never blocked on Render free tier)
  const brevoKey = process.env.BREVO_API_KEY;
  if (brevoKey) {
    const actionText = purpose === "reset" ? "Password Reset" : "Sign In";
    const resp = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "api-key": brevoKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        sender: { name: "UniRide", email: process.env.SMTP_USER || "noreply@uniride.app" },
        to: [{ email: toEmail }],
        subject: `UniRide ${actionText} OTP: ${code}`,
        htmlContent: `<p>Your UniRide ${actionText} OTP is <strong>${code}</strong>. Valid for 5 minutes.</p>`,
      }),
    });
    if (!resp.ok) throw new Error(`Brevo API failed: ${await resp.text()}`);
    return { configured: true };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  const actionText = purpose === "reset" ? "Password Reset" : "Sign In";
  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"UniRide" <${user}>`,
    to: toEmail,
    subject: `UniRide ${actionText} OTP: ${code}`,
    text: `Your UniRide ${actionText} OTP is ${code}. It is valid for 5 minutes.`,
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:24px;border:1px solid #e2e8f0;border-radius:16px;">
        <h2 style="color:#059669;margin:0 0 8px;">UniRide ${actionText}</h2>
        <p style="color:#334155;font-size:14px;">Use the 6-digit OTP below to complete your ${actionText.toLowerCase()}:</p>
        <div style="font-size:28px;font-weight:800;letter-spacing:6px;background:#f1f5f9;padding:14px;text-align:center;border-radius:12px;color:#0f172a;margin:16px 0;">
          ${code}
        </div>
        <p style="color:#64748b;font-size:12px;">This code expires in 5 minutes. If you did not request this, you can ignore this email.</p>
      </div>
    `,
  });
  return { configured: true };
}

function findUserByEmail(email, expectedRole, universityId) {
  const normalized = String(email || "").trim().toLowerCase();
  if (!normalized) return null;
  const row = db.prepare("SELECT data_json FROM users WHERE email = ?").get(normalized);
  if (!row) return null;
  const u = JSON.parse(row.data_json);
  if (expectedRole && u.role !== expectedRole) return null;
  if (universityId && u.role !== "admin" && u.universityId !== universityId) return null;
  return u;
}

async function sendSmsOtp(rawPhone, code, purpose) {
  const digits = String(rawPhone || "").replace(/\D/g, "");
  const phone10 = digits.length > 10 ? digits.slice(-10) : digits;
  const e164 = String(rawPhone || "").trim().startsWith("+")
    ? "+" + digits
    : "+91" + phone10;

  const msgBody = `Your UniRide ${purpose === "reset" ? "password reset" : "login"} OTP is ${code}. Valid for 5 minutes.`;

  // Option 1: Twilio
  const twSid = process.env.TWILIO_ACCOUNT_SID;
  const twToken = process.env.TWILIO_AUTH_TOKEN;
  const twFrom = process.env.TWILIO_PHONE_NUMBER;
  if (twSid && twToken && twFrom) {
    const auth = Buffer.from(`${twSid}:${twToken}`).toString("base64");
    const body = new URLSearchParams({ To: e164, From: twFrom, Body: msgBody });
    const resp = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${twSid}/Messages.json`, {
      method: "POST",
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Twilio SMS failed: ${errText}`);
    }
    return { provider: "twilio" };
  }

  // Option 2: Fast2SMS (India)
  const f2sKey = process.env.FAST2SMS_API_KEY;
  if (f2sKey) {
    const resp = await fetch("https://www.fast2sms.com/dev/bulkV2", {
      method: "POST",
      headers: {
        authorization: f2sKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        route: "q",
        message: msgBody,
        language: "english",
        flash: 0,
        numbers: phone10,
      }),
    });
    const data = await resp.json();
    if (!resp.ok || data.return === false) {
      throw new Error(`Fast2SMS failed: ${data.message || resp.status}`);
    }
    return { provider: "fast2sms" };
  }

  return { provider: null };
}

function findUserByPhone(phone, expectedRole, universityId) {
  const key = normalizePhoneKey(phone);
  if (!key || key.length < 7) return null;
  const all = getAllFromTable("users");
  return all.find((u) => {
    if (normalizePhoneKey(u.phone) !== key) return false;
    if (expectedRole && u.role !== expectedRole) return false;
    if (universityId && u.role !== "admin" && u.universityId !== universityId) return false;
    return true;
  }) || null;
}

// ── Health & Bootstrap ───────────────────────────────────────────
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', database: 'sqlite', timestamp: new Date().toISOString() });
});

app.get('/api/bootstrap', (req, res) => {
  const currentUser = getAuthUser(req);
  const universities = getUniversities();
  const checkpoints = db.prepare('SELECT id, university_id as universityId, name, category, description FROM checkpoints').all();
  const allowedDomains = getAllowedDomains();

  if (!currentUser) {
    return res.json({
      currentUser: null,
      users: [],
      universities,
      checkpoints,
      pools: [],
      drivers: [],
      lostItems: [],
      tickets: [],
      notifications: [],
      allowedDomains,
    });
  }

  const allDrivers = getAllFromTable('drivers');
  const allPools = getAllFromTable('pools', 'ORDER BY created_at DESC');
  const allLost = getAllFromTable('lost_items', 'ORDER BY created_at DESC');
  const allTickets = getAllFromTable('tickets', 'ORDER BY created_at DESC');
  const notifications = getAllFromTable('notifications', 'ORDER BY timestamp DESC');

  if (currentUser.role === 'admin') {
    const adminUniv = getAdminUniversity(currentUser.id);
    const univId = adminUniv?.id || currentUser.universityId || null;
    const allUsers = getAllFromTable('users');
    const scopedUsers = allUsers.filter((u) => u.role === 'admin' || (univId && u.universityId === univId));
    const scopedDrivers = univId ? allDrivers.filter((d) => d.universityId === univId) : [];
    const scopedPools = univId ? allPools.filter((p) => p.universityId === univId) : [];
    const scopedLost = univId ? allLost.filter((l) => !l.universityId || l.universityId === univId) : [];

    return res.json({
      currentUser,
      users: scopedUsers,
      universities,
      checkpoints: univId ? checkpoints.filter((c) => c.universityId === univId) : [],
      pools: scopedPools,
      drivers: scopedDrivers,
      lostItems: scopedLost,
      notifications,
      allowedDomains,
    });
  }

  // Student or Driver: scoped to their university
  const univId = currentUser.universityId;
  return res.json({
    currentUser,
    users: [],
    universities,
    checkpoints: univId ? checkpoints.filter((c) => c.universityId === univId) : checkpoints,
    pools: (univId ? allPools.filter((p) => p.universityId === univId) : allPools).filter((p) => !p.isDeleted),
    drivers: univId
      ? allDrivers
          .filter((d) => d.universityId === univId && d.verifiedByProctor)
          .map((d) => (d.currentStatus === "AVAILABLE" ? d : { ...d, liveLocation: null }))
      : [],
    lostItems: univId ? allLost.filter((l) => !l.universityId || l.universityId === univId) : allLost,
    tickets: univId ? allTickets.filter((t) => !t.universityId || t.universityId === univId) : allTickets,
    notifications,
    allowedDomains,
  });
});

// ── Auth Routes ──────────────────────────────────────────────────
app.post('/api/auth/register', (req, res) => {
  const {
    name,
    email,
    rollNo,
    phone,
    department,
    year,
    gender,
    hostel,
    emergencyContact,
    password,
    role,
    universityId,
    vehicleNumber,
    vehicleColor,
    vehicleType,
    maxCapacity,
    standbyZone,
    licenseData,
    licenseFileName,
  } = req.body || {};

  const targetRole = role === 'driver' ? 'driver' : 'student';

  if (!name || !email || !phone || !password) {
    return res.status(400).json({ success: false, error: 'Name, email, phone, and password are required.' });
  }
  if (!universityId) {
    return res.status(400).json({ success: false, error: 'Please select your University / College.' });
  }
  const univ = getUniversityById(universityId);
  if (!univ) {
    return res.status(400).json({ success: false, error: 'Selected University / College was not found.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
  }

  const normalizedEmail = String(email).trim().toLowerCase();
  if (targetRole === 'student' && !isEmailAllowedForHost(normalizedEmail)) {
    const allowed = getAllowedDomains().join(', ');
    return res.status(403).json({
      success: false,
      error: `Only verified college emails (${allowed}) are allowed for Host / Pillion.`,
    });
  }

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
  }

  const userId = `${targetRole}-${Date.now()}`;
  let driverId;

  if (targetRole === 'driver') {
    if (!vehicleNumber || !standbyZone) {
      return res.status(400).json({
        success: false,
        error: 'Vehicle number and standby stop point are required for driver registration.',
      });
    }
    if (!licenseData) {
      return res.status(400).json({
        success: false,
        error: 'Driving License upload is required for driver registration.',
      });
    }

    driverId = `drv-${Date.now()}`;
    const newDriver = {
      id: driverId,
      universityId: univ.id,
      universityName: univ.name,
      name: String(name).trim(),
      phone: String(phone).trim(),
      photo: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
      vehicleNumber: String(vehicleNumber).trim().toUpperCase(),
      vehicleColor: vehicleColor || 'Green & White Eco',
      vehicleType: ['tomtom', 'auto', 'taxi', 'bike', 'car'].includes(vehicleType) ? vehicleType : 'tomtom',
      maxCapacity: Number(maxCapacity) > 0 ? Number(maxCapacity) : 4,
      standbyZone: String(standbyZone).trim(),
      currentStatus: 'OFFLINE',
      verifiedByProctor: false,
      licenseData: String(licenseData),
      licenseFileName: String(licenseFileName || 'driving-license'),
      rating: 5.0,
      totalTrips: 0,
      experienceYears: 1,
      reviews: [],
    };
    db.prepare('INSERT INTO drivers (id, data_json) VALUES (?, ?)').run(driverId, JSON.stringify(newDriver));
  }

  const newUser = {
    id: userId,
    name: String(name).trim(),
    email: normalizedEmail,
    rollNo: targetRole === 'driver' ? String(vehicleNumber).toUpperCase() : String(rollNo || 'STUDENT').trim().toUpperCase(),
    phone: String(phone).trim(),
    department: targetRole === 'driver' ? 'Registered Campus Driver' : (department || 'General'),
    year: targetRole === 'driver' ? 'Driver' : (year || '1st Year'),
    gender: gender || 'Other',
    hostel: targetRole === 'driver' ? String(standbyZone).trim() : (hostel || 'Campus Hostel'),
    emergencyContact: emergencyContact || undefined,
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
    isVerifiedStudent: targetRole === 'student',
    role: targetRole,
    universityId: univ.id,
    universityName: univ.name,
    driverId,
  };

  db.prepare('INSERT INTO users (id, email, password_hash, data_json, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(newUser.id, normalizedEmail, hashPassword(String(password)), JSON.stringify(newUser), new Date().toISOString());

  broadcast('all');

  if (targetRole === 'driver') {
    // Drivers CANNOT sign in until verified by the university's Admin
    return res.status(201).json({
      success: true,
      pendingVerification: true,
      message: `Registration submitted for ${univ.name}! Verification is pending — your Driving License must be approved by the ${univ.name} Admin before you can sign in.`,
    });
  }

  const token = createSession(newUser.id);
  res.status(201).json({ success: true, user: newUser, token });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password, expectedRole, universityId } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password are required.' });
  }
  const row = db.prepare('SELECT id, password_hash, data_json FROM users WHERE email = ?')
    .get(String(email).trim().toLowerCase());
  if (!row || !verifyPassword(String(password), row.password_hash)) {
    return res.status(401).json({ success: false, error: 'Invalid email or password.' });
  }
  const user = JSON.parse(row.data_json);

  if (expectedRole && user.role !== expectedRole) {
    const roleLabel = expectedRole === 'admin' ? 'Admin' : expectedRole === 'driver' ? 'Driver' : 'Host / Pillion';
    return res.status(403).json({
      success: false,
      error: `This account is not registered as ${roleLabel}. Please use the matching login option.`,
    });
  }

  if (user.role !== 'admin') {
    if (!universityId) {
      return res.status(400).json({ success: false, error: 'Please choose your University / College.' });
    }
    if (user.universityId !== universityId) {
      return res.status(403).json({
        success: false,
        error: `This account is registered under ${user.universityName || 'another university'}, not the selected university.`,
      });
    }
  }

  if (user.role === 'student' && !isEmailAllowedForHost(user.email)) {
    const allowed = getAllowedDomains().join(', ');
    return res.status(403).json({
      success: false,
      error: `Access restricted: only ${allowed} email addresses are permitted for Host / Pillion.`,
    });
  }

  if (user.role === 'driver') {
    const drv = user.driverId ? getDriverById(user.driverId) : null;
    if (!drv || !drv.verifiedByProctor) {
      return res.status(403).json({
        success: false,
        pendingVerification: true,
        error: `Verification Pending: Your Driving License has not been verified yet by the ${user.universityName || 'university'} Admin.`,
      });
    }
  }

  const token = createSession(user.id);
  res.json({ success: true, user, token });
});


app.post("/api/auth/request-otp", async (req, res) => {
  const { email, expectedRole, universityId, purpose = "login" } = req.body || {};
  const role = expectedRole === "driver" ? "driver" : "student";
  if (!email) return res.status(400).json({ success: false, error: "Email address is required." });
  if (!universityId) return res.status(400).json({ success: false, error: "Please choose your University / College." });

  const user = findUserByEmail(email, role, universityId);
  if (!user) {
    return res.status(404).json({
      success: false,
      error: "No registered account found with this email for the selected university and role.",
    });
  }

  if (user.role === "driver") {
    const drv = user.driverId ? getDriverById(user.driverId) : null;
    if (!drv || !drv.verifiedByProctor) {
      return res.status(403).json({
        success: false,
        pendingVerification: true,
        error: `Verification Pending: Your Driving License has not been verified yet by the ${user.universityName || "university"} Admin.`,
      });
    }
  }

  const emailKey = user.email.toLowerCase();
  const code = String(crypto.randomInt(100000, 999999));
  const expiresAt = Date.now() + 5 * 60 * 1000;
  const otpId = `otp-${Date.now()}-${crypto.randomInt(100, 999)}`;

  try {
    const mailRes = await sendEmailOtp(user.email, code, purpose);
    if (!mailRes.configured) {
      return res.status(503).json({
        success: false,
        error: "Email OTP is not configured on the server. Add SMTP_USER and SMTP_PASS (Gmail App Password) in Render Environment Variables.",
      });
    }
  } catch (err) {
    console.error("Email OTP send error:", err);
    return res.status(502).json({
      success: false,
      error: "Failed to send OTP email. Please check SMTP_USER / SMTP_PASS settings.",
    });
  }

  db.prepare("INSERT INTO otp_codes (id, phone_key, user_id, purpose, code, expires_at, used) VALUES (?, ?, ?, ?, ?, ?, 0)")
    .run(otpId, emailKey, user.id, purpose, code, expiresAt);

  res.json({
    success: true,
    message: `OTP sent to ${user.email}. Check your inbox (and spam folder).`,
  });
});

app.post("/api/auth/verify-otp-login", (req, res) => {
  const { email, otp, expectedRole, universityId } = req.body || {};
  const role = expectedRole === "driver" ? "driver" : "student";
  if (!email || !otp) {
    return res.status(400).json({ success: false, error: "Email and OTP are required." });
  }
  const user = findUserByEmail(email, role, universityId);
  if (!user) {
    return res.status(404).json({ success: false, error: "Account not found." });
  }

  if (user.role === "driver") {
    const drv = user.driverId ? getDriverById(user.driverId) : null;
    if (!drv || !drv.verifiedByProctor) {
      return res.status(403).json({
        success: false,
        pendingVerification: true,
        error: `Verification Pending: Your Driving License has not been verified yet by the ${user.universityName || "university"} Admin.`,
      });
    }
  }

  const emailKey = user.email.toLowerCase();
  const row = db.prepare(
    "SELECT id, code, expires_at, used FROM otp_codes WHERE phone_key = ? AND user_id = ? AND purpose = 'login' ORDER BY expires_at DESC LIMIT 1"
  ).get(emailKey, user.id);

  if (!row || row.used || row.expires_at < Date.now() || row.code !== String(otp).trim()) {
    return res.status(401).json({ success: false, error: "Invalid or expired OTP." });
  }

  db.prepare("UPDATE otp_codes SET used = 1 WHERE id = ?").run(row.id);
  const token = createSession(user.id);
  res.json({ success: true, user, token });
});

app.post("/api/auth/reset-password", (req, res) => {
  const { email, otp, newPassword, expectedRole, universityId } = req.body || {};
  const role = expectedRole === "driver" ? "driver" : "student";
  if (!email || !otp || !newPassword) {
    return res.status(400).json({ success: false, error: "Email, OTP, and new password are required." });
  }
  if (String(newPassword).length < 6) {
    return res.status(400).json({ success: false, error: "New password must be at least 6 characters." });
  }
  const user = findUserByEmail(email, role, universityId);
  if (!user) {
    return res.status(404).json({ success: false, error: "Account not found." });
  }

  const emailKey = user.email.toLowerCase();
  const row = db.prepare(
    "SELECT id, code, expires_at, used FROM otp_codes WHERE phone_key = ? AND user_id = ? AND purpose = 'reset' ORDER BY expires_at DESC LIMIT 1"
  ).get(emailKey, user.id);

  if (!row || row.used || row.expires_at < Date.now() || row.code !== String(otp).trim()) {
    return res.status(401).json({ success: false, error: "Invalid or expired OTP." });
  }

  db.prepare("UPDATE otp_codes SET used = 1 WHERE id = ?").run(row.id);
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hashPassword(String(newPassword)), user.id);
  res.json({ success: true, message: "Password updated! You can now sign in with your new password." });
});

app.post('/api/auth/logout', (req, res) => {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (token) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
  }
  res.json({ success: true });
});

app.get('/api/auth/me', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ user });
});

app.put('/api/auth/profile', (req, res) => {
  const user = requireAuth(req, res);
  if (!user) return;
  const updated = { ...user, ...(req.body || {}), id: user.id, role: user.role, universityId: user.universityId, universityName: user.universityName };
  db.prepare('UPDATE users SET data_json = ? WHERE id = ?').run(JSON.stringify(updated), user.id);
  if (user.role === 'driver' && user.driverId && req.body?.avatar) {
    const drv = getDriverById(user.driverId);
    if (drv) {
      drv.photo = req.body.avatar;
      db.prepare('UPDATE drivers SET data_json = ? WHERE id = ?').run(JSON.stringify(drv), drv.id);
    }
  }
  broadcast('users');
  res.json({ success: true, user: updated });
});

// ── Admin University & Stop Points Routes ────────────────────────
app.post('/api/admin/university', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin access required.' });

  const existingForAdmin = getAdminUniversity(actor.id);
  if (existingForAdmin) {
    return res.status(400).json({
      success: false,
      error: `You already manage "${existingForAdmin.name}". One admin can only manage one university/college.`,
    });
  }

  const name = String(req.body?.name || '').trim();
  if (!name || name.length < 3) {
    return res.status(400).json({ success: false, error: 'Please enter a valid university/college name.' });
  }

  const nameLower = name.toLowerCase();
  const duplicate = db.prepare('SELECT id, name FROM universities WHERE name_lower = ?').get(nameLower);
  if (duplicate) {
    return res.status(409).json({
      success: false,
      error: `"${duplicate.name}" is already registered by another admin. Duplicate universities are not allowed.`,
    });
  }

  const univId = `univ-${Date.now()}`;
  const createdAt = new Date().toISOString();
  db.prepare('INSERT INTO universities (id, name, name_lower, admin_id, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(univId, name, nameLower, actor.id, createdAt);

  const updatedAdmin = { ...actor, universityId: univId, universityName: name };
  db.prepare('UPDATE users SET data_json = ? WHERE id = ?').run(JSON.stringify(updatedAdmin), actor.id);

  broadcast('all');
  res.status(201).json({ success: true, university: { id: univId, name, adminId: actor.id, createdAt } });
});

app.post('/api/admin/checkpoints', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin access required.' });

  const adminUniv = getAdminUniversity(actor.id);
  if (!adminUniv) {
    return res.status(400).json({ success: false, error: 'Please register your university/college first.' });
  }

  const name = String(req.body?.name || '').trim();
  const category = String(req.body?.category || 'Campus Gate').trim();
  const description = String(req.body?.description || '').trim();
  if (!name) return res.status(400).json({ success: false, error: 'Stop point name is required.' });

  const cpId = `cp-${Date.now()}`;
  db.prepare('INSERT INTO checkpoints (id, university_id, name, category, description) VALUES (?, ?, ?, ?, ?)')
    .run(cpId, adminUniv.id, name, category, description);

  broadcast('all');
  res.status(201).json({
    success: true,
    checkpoint: { id: cpId, universityId: adminUniv.id, name, category, description },
  });
});

app.delete('/api/admin/checkpoints/:id', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin access required.' });

  const adminUniv = getAdminUniversity(actor.id);
  if (!adminUniv) return res.status(400).json({ success: false, error: 'No university assigned.' });

  const cp = db.prepare('SELECT university_id FROM checkpoints WHERE id = ?').get(req.params.id);
  if (!cp) return res.status(404).json({ success: false, error: 'Stop point not found.' });
  if (cp.university_id !== adminUniv.id) {
    return res.status(403).json({ success: false, error: 'You can only delete stop points for your own university.' });
  }

  db.prepare('DELETE FROM checkpoints WHERE id = ?').run(req.params.id);
  broadcast('all');
  res.json({ success: true });
});

// ── Admin Accounts & Domains ─────────────────────────────────────
app.get('/api/admin/admins', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });
  const admins = getAllFromTable('users').filter((u) => u.role === 'admin');
  res.json({ admins });
});

app.post('/api/admin/admins', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin access required.' });

  const { name, email, password, phone } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: 'Name, email, and password are required.' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (existing) {
    return res.status(409).json({ success: false, error: 'An account with this email already exists.' });
  }

  const newAdmin = {
    id: `admin-${Date.now()}`,
    name: String(name).trim(),
    email: normalizedEmail,
    rollNo: `ADMIN-${Math.floor(10 + Math.random() * 89)}`,
    phone: phone ? String(phone).trim() : '+91 00000 00000',
    department: 'Platform Administration',
    year: 'Admin',
    gender: 'Other',
    hostel: 'Admin Control Center',
    avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
    isVerifiedStudent: true,
    role: 'admin',
  };

  db.prepare('INSERT INTO users (id, email, password_hash, data_json, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(newAdmin.id, normalizedEmail, hashPassword(String(password)), JSON.stringify(newAdmin), new Date().toISOString());

  broadcast('users');
  res.status(201).json({ success: true, admin: newAdmin });
});

app.patch('/api/admin/users/:id/verify', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });

  const adminUniv = getAdminUniversity(actor.id);
  const target = getUserById(req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (!adminUniv || target.universityId !== adminUniv.id) {
    return res.status(403).json({ error: 'You can only manage users of your own university.' });
  }

  const updated = { ...target, isVerifiedStudent: !target.isVerifiedStudent };
  db.prepare('UPDATE users SET data_json = ? WHERE id = ?').run(JSON.stringify(updated), target.id);
  broadcast('users');
  res.json({ success: true, user: updated });
});

app.delete('/api/admin/users/:id', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });

  const adminUniv = getAdminUniversity(actor.id);
  const target = getUserById(req.params.id);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.role === 'admin') return res.status(400).json({ error: 'Cannot delete admin accounts here.' });
  if (!adminUniv || target.universityId !== adminUniv.id) {
    return res.status(403).json({ error: 'Only the admin of this university can delete its host/driver.' });
  }

  if (target.driverId) {
    db.prepare('DELETE FROM drivers WHERE id = ?').run(target.driverId);
  }
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(target.id);
  db.prepare('DELETE FROM users WHERE id = ?').run(target.id);
  broadcast('all');
  res.json({ success: true });
});

app.delete('/api/admin/drivers/:id', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });

  const adminUniv = getAdminUniversity(actor.id);
  const drv = getDriverById(req.params.id);
  if (!drv) return res.status(404).json({ error: 'Driver not found' });
  if (!adminUniv || drv.universityId !== adminUniv.id) {
    return res.status(403).json({ error: 'Only the admin of this university can delete its drivers.' });
  }

  // Also delete linked user account & sessions
  const allUsers = getAllFromTable('users');
  const linkedUser = allUsers.find((u) => u.driverId === drv.id);
  if (linkedUser) {
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(linkedUser.id);
    db.prepare('DELETE FROM users WHERE id = ?').run(linkedUser.id);
  }
  db.prepare('DELETE FROM drivers WHERE id = ?').run(drv.id);
  broadcast('all');
  res.json({ success: true });
});

app.post('/api/admin/domains', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin access required.' });

  let { domain } = req.body || {};
  domain = String(domain || '').trim().toLowerCase();
  if (!domain) return res.status(400).json({ success: false, error: 'Domain is required (e.g. @tezu.ac.in).' });
  if (!domain.startsWith('@')) domain = '@' + domain;
  if (!/^@[a-z0-9.-]+\.[a-z]{2,}$/.test(domain)) {
    return res.status(400).json({ success: false, error: 'Invalid domain format. Example: @tezu.ac.in' });
  }

  db.prepare('INSERT OR IGNORE INTO allowed_domains (domain, added_by, created_at) VALUES (?, ?, ?)')
    .run(domain, actor.email, new Date().toISOString());
  broadcast('all');
  res.status(201).json({ success: true, allowedDomains: getAllowedDomains() });
});

app.delete('/api/admin/domains/:domain', (req, res) => {
  const actor = requireAuth(req, res);
  if (!actor) return;
  if (actor.role !== 'admin') return res.status(403).json({ success: false, error: 'Admin access required.' });

  const current = getAllowedDomains();
  if (current.length <= 1) {
    return res.status(400).json({ success: false, error: 'At least one allowed email domain must remain active.' });
  }

  const target = decodeURIComponent(req.params.domain).toLowerCase();
  db.prepare('DELETE FROM allowed_domains WHERE domain = ?').run(target);
  broadcast('all');
  res.json({ success: true, allowedDomains: getAllowedDomains() });
});

// ── Ride Pools Routes ────────────────────────────────────────────
app.post('/api/pools', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const poolData = req.body || {};
  if (!poolData.origin || !poolData.destination || !poolData.departureDate || !poolData.departureTime) {
    return res.status(400).json({ error: 'Origin, destination, date, and time are required.' });
  }

  const totalCapacity = Number(poolData.totalCapacity) || 7;
  const totalEstimatedFare = Number(poolData.totalEstimatedFare) || 140;
  const vehicleNames = {
    tomtom: 'TomTom E-Rickshaw',
    auto: 'Auto-Rickshaw',
    taxi: 'Taxi',
    bike: 'Bike',
    car: 'Car',
    cab: 'Campus Shared Cab',
  };

  const newPool = {
    id: `pool-${Date.now()}`,
    universityId: currentUser.universityId,
    universityName: currentUser.universityName,
    hostId: currentUser.id,
    hostName: currentUser.name,
    hostGender: currentUser.gender,
    hostPhone: currentUser.phone,
    hostEmail: currentUser.email,
    hostRollNo: currentUser.rollNo,
    hostDepartment: `${currentUser.department}, ${currentUser.year}`,
    hostAvatar: currentUser.avatar,
    vehicleType: poolData.vehicleType || 'tomtom',
    vehicleTypeName: vehicleNames[poolData.vehicleType || 'tomtom'] || vehicleNames.tomtom,
    origin: poolData.origin,
    destination: poolData.destination,
    intermediateStoppages: Array.isArray(poolData.intermediateStoppages) ? poolData.intermediateStoppages : [],
    departureDate: poolData.departureDate,
    departureTime: poolData.departureTime,
    poolCategory: poolData.poolCategory || 'Campus Regular',
    totalCapacity,
    currentConfirmed: 1,
    seatsAvailable: totalCapacity - 1,
    totalEstimatedFare,
    estimatedFarePerSeat: Math.round(totalEstimatedFare / totalCapacity),
    isWomenOnly: Boolean(poolData.isWomenOnly),
    luggageFriendly: Boolean(poolData.luggageFriendly),
    notes: poolData.notes || '',
    driverPhone: poolData.driverPhone ? String(poolData.driverPhone).trim() : '',
    driverName: poolData.driverName ? String(poolData.driverName).trim() : '',
    driverVehicleNumber: poolData.driverVehicleNumber ? String(poolData.driverVehicleNumber).trim() : '',
    interestedDrivers: [],
    status: 'LOOKING',
    confirmedRiders: [
      {
        userId: currentUser.id,
        name: `${currentUser.name} (Host)`,
        gender: currentUser.gender,
        phone: currentUser.phone,
        rollNo: currentUser.rollNo,
        dropPoint: poolData.destination,
        fareShare: Math.round(totalEstimatedFare / totalCapacity),
        joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isHost: true,
      },
    ],
    joinRequests: [],
    chatMessages: [
      {
        id: `msg-${Date.now()}`,
        senderId: 'system',
        senderName: 'UniRide System',
        text: `${currentUser.name} created this pool (${poolData.origin} → ${poolData.destination}).`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isSystem: true,
      },
    ],
    createdAt: new Date().toISOString(),
  };

  savePool(newPool);
  broadcast('pools');
  res.status(201).json({ success: true, pool: newPool });
});

app.post('/api/pools/:id/join', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const pool = getPoolById(req.params.id);
  if (!pool) return res.json({ success: false, message: 'Ride pool not found.' });

  const { requestedSeats = 1, dropPoint, message } = req.body || {};
  const seats = Number(requestedSeats) || 1;

  if (pool.isWomenOnly && currentUser.gender !== 'Female') {
    return res.json({ success: false, message: 'This is a Women-Only safe pool restricted to female students.' });
  }
  if (pool.hostId === currentUser.id) {
    return res.json({ success: false, message: 'You are the host of this ride pool.' });
  }
  if (pool.confirmedRiders.some((r) => r.userId === currentUser.id)) {
    return res.json({ success: false, message: 'You are already confirmed in this pool.' });
  }
  if (pool.joinRequests.some((r) => r.userId === currentUser.id && r.status === 'PENDING')) {
    return res.json({ success: false, message: 'You already have a pending request for this pool.' });
  }
  if (pool.seatsAvailable < seats) {
    return res.json({ success: false, message: `Only ${pool.seatsAvailable} seat(s) left in this pool.` });
  }

  const newReq = {
    id: `req-${Date.now()}`,
    userId: currentUser.id,
    name: currentUser.name,
    gender: currentUser.gender,
    phone: currentUser.phone,
    rollNo: currentUser.rollNo,
    dropPoint: dropPoint || pool.destination,
    requestedSeats: seats,
    message: message || '',
    status: 'PENDING',
    createdAt: 'Just now',
  };

  pool.joinRequests.push(newReq);
  savePool(pool);

  addNotification({
    id: `notif-${Date.now()}`,
    userId: pool.hostId,
    title: 'New Seat Request!',
    message: `${currentUser.name} (${currentUser.rollNo}) requested ${seats} seat(s) for ${pool.destination}.`,
    type: 'REQUEST',
    rideId: pool.id,
    read: false,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  broadcast('pools');
  res.json({ success: true, message: 'Join request sent to host! You will be notified once accepted.', pool });
});

app.post('/api/pools/:id/requests/:reqId/respond', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const pool = getPoolById(req.params.id);
  if (!pool) return res.status(404).json({ error: 'Pool not found' });

  const { decision } = req.body || {};
  const targetReq = pool.joinRequests.find((r) => r.id === req.params.reqId);
  if (!targetReq) return res.status(404).json({ error: 'Request not found' });

  pool.joinRequests = pool.joinRequests.map((r) =>
    r.id === req.params.reqId ? { ...r, status: decision === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED' } : r
  );

  if (decision === 'ACCEPT') {
    const newConfirmedCount = pool.currentConfirmed + targetReq.requestedSeats;
    const newSeatsAvail = Math.max(0, pool.totalCapacity - newConfirmedCount);
    const updatedFarePerPerson = Math.round(pool.totalEstimatedFare / newConfirmedCount);

    const newRider = {
      userId: targetReq.userId,
      name: targetReq.name,
      gender: targetReq.gender,
      phone: targetReq.phone,
      rollNo: targetReq.rollNo,
      dropPoint: targetReq.dropPoint,
      fareShare: updatedFarePerPerson,
      joinedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    pool.confirmedRiders = [...pool.confirmedRiders, newRider].map((r) => ({
      ...r,
      fareShare: updatedFarePerPerson,
    }));
    pool.currentConfirmed = newConfirmedCount;
    pool.seatsAvailable = newSeatsAvail;
    pool.status = newSeatsAvail <= 0 ? 'FULL' : pool.status;

    pool.chatMessages.push({
      id: `msg-${Date.now()}`,
      senderId: 'system',
      senderName: 'UniRide System',
      text: `${targetReq.name} joined the pool (Drop: ${targetReq.dropPoint}). Fare split is now ₹${updatedFarePerPerson}/person.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isSystem: true,
    });

    addNotification({
      id: `notif-${Date.now()}`,
      userId: targetReq.userId,
      title: 'Seat Request Accepted!',
      message: `Your request for ${pool.origin} → ${pool.destination} was accepted by ${pool.hostName}.`,
      type: 'ACCEPTED',
      rideId: pool.id,
      read: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  } else {
    addNotification({
      id: `notif-${Date.now()}`,
      userId: targetReq.userId,
      title: 'Seat Request Declined',
      message: `${pool.hostName} declined your request for the ${pool.departureTime} ${pool.destination} pool.`,
      type: 'REJECTED',
      rideId: pool.id,
      read: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    });
  }

  savePool(pool);
  broadcast('pools');
  res.json({ success: true, pool });
});

app.patch('/api/pools/:id/status', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const pool = getPoolById(req.params.id);
  if (!pool) return res.status(404).json({ error: 'Pool not found' });
  const { status } = req.body || {};
  pool.status = status;
  pool.chatMessages.push({
    id: `msg-${Date.now()}`,
    senderId: 'system',
    senderName: 'UniRide System',
    text: `Ride status updated to ${status}.`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    isSystem: true,
  });
  savePool(pool);
  broadcast('pools');
  res.json({ success: true, pool });
});

app.post('/api/pools/:id/chat', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const pool = getPoolById(req.params.id);
  if (!pool) return res.status(404).json({ error: 'Pool not found' });
  const { text } = req.body || {};
  if (!text || !String(text).trim()) return res.status(400).json({ error: 'Message text required' });

  pool.chatMessages.push({
    id: `msg-${Date.now()}`,
    senderId: currentUser.id,
    senderName: currentUser.name,
    senderGender: currentUser.gender,
    text: String(text).trim(),
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  });

  savePool(pool);
  broadcast('pools');
  res.json({ success: true, pool });
});

app.delete('/api/pools/:id', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const pool = getPoolById(req.params.id);
  if (pool && currentUser.role === 'admin') {
    const adminUniv = getAdminUniversity(currentUser.id);
    if (!adminUniv || pool.universityId !== adminUniv.id) {
      return res.status(403).json({ error: 'You can only moderate pools of your own university.' });
    }
  }
  if (pool) {
    pool.isDeleted = true;
    pool.deletedAt = new Date().toISOString();
    pool.deletedBy = currentUser.role;
    pool.status = "CANCELLED";
    savePool(pool);
  }
  broadcast('pools');
  res.json({ success: true });
});


app.post("/api/pools/:id/interested", (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  if (currentUser.role !== "driver") {
    return res.status(403).json({ success: false, error: "Only verified drivers can express interest." });
  }
  const pool = getPoolById(req.params.id);
  if (!pool) return res.status(404).json({ success: false, error: "Ride pool not found." });

  const drv = currentUser.driverId ? getDriverById(currentUser.driverId) : null;
  if (!drv) return res.status(404).json({ success: false, error: "Driver profile not found." });

  const { offeredFare, note } = req.body || {};
  const list = Array.isArray(pool.interestedDrivers) ? pool.interestedDrivers : [];
  if (list.some((d) => d.driverId === drv.id)) {
    return res.json({ success: false, error: "You have already sent an interest offer for this pool." });
  }

  const offer = {
    driverId: drv.id,
    driverName: drv.name,
    driverPhone: drv.phone,
    vehicleNumber: drv.vehicleNumber,
    standbyZone: drv.standbyZone,
    offeredFare: offeredFare ? Number(offeredFare) : undefined,
    note: note ? String(note).trim() : undefined,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  };

  pool.interestedDrivers = [offer, ...list];
  savePool(pool);

  addNotification({
    id: `notif-${Date.now()}`,
    userId: pool.hostId,
    title: "Interested Driver!",
    message: `${drv.name} (${drv.vehicleNumber}) is interested in your ${pool.destination} pool${offer.offeredFare ? ` for ₹${offer.offeredFare}` : ""}. Check pool details to call & assign.`,
    type: "SYSTEM",
    rideId: pool.id,
    read: false,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
  });

  broadcast("pools");
  res.json({ success: true, pool });
});

app.post("/api/pools/:id/assign-driver", (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const pool = getPoolById(req.params.id);
  if (!pool) return res.status(404).json({ error: "Pool not found" });
  if (pool.hostId !== currentUser.id && currentUser.role !== "admin") {
    return res.status(403).json({ error: "Only the pool host can change the driver." });
  }

  const { driverName, driverPhone, driverVehicleNumber, newTotalFare } = req.body || {};
  pool.driverName = driverName || "";
  pool.driverPhone = driverPhone || "";
  pool.driverVehicleNumber = driverVehicleNumber || "";

  if (newTotalFare && Number(newTotalFare) > 0) {
    pool.totalEstimatedFare = Number(newTotalFare);
    pool.estimatedFarePerSeat = Math.round(pool.totalEstimatedFare / (pool.totalCapacity || 1));
    const perPerson = Math.round(pool.totalEstimatedFare / (pool.currentConfirmed || 1));
    pool.confirmedRiders = pool.confirmedRiders.map((r) => ({ ...r, fareShare: perPerson }));
  }

  pool.chatMessages.push({
    id: `msg-${Date.now()}`,
    senderId: "system",
    senderName: "UniRide System",
    text: `Host updated the pool driver to ${driverName || "Assigned Driver"} (${driverPhone || "N/A"})${newTotalFare ? ` at ₹${newTotalFare} total fare` : ""}.`,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    isSystem: true,
  });

  savePool(pool);
  broadcast("pools");
  res.json({ success: true, pool });
});

// ── Drivers Routes

app.patch("/api/driver/experience", (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  if (currentUser.role !== "driver" || !currentUser.driverId) {
    return res.status(403).json({ success: false, error: "Driver account required." });
  }
  const drv = getDriverById(currentUser.driverId);
  if (!drv) return res.status(404).json({ success: false, error: "Driver not found." });
  const years = Number(req.body?.years);
  if (!Number.isFinite(years) || years < 0 || years > 80) {
    return res.status(400).json({ success: false, error: "Please enter valid years (0-80)." });
  }
  drv.reportedExperienceYears = years;
  drv.experienceYears = years;
  db.prepare("UPDATE drivers SET data_json = ? WHERE id = ?").run(JSON.stringify(drv), drv.id);
  broadcast("drivers");
  res.json({ success: true, driver: drv });
});
app.patch('/api/drivers/:id/status', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const drv = getDriverById(req.params.id);
  if (!drv) return res.status(404).json({ error: 'Driver not found' });
  drv.currentStatus = req.body.status;
  if (req.body.status !== "AVAILABLE") drv.liveLocation = null;
  if (req.body.standbyZone) drv.standbyZone = req.body.standbyZone;
  db.prepare('UPDATE drivers SET data_json = ? WHERE id = ?').run(JSON.stringify(drv), drv.id);
  broadcast('drivers');
  res.json({ success: true, driver: drv });
});


app.patch("/api/drivers/:id/location", (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const drv = getDriverById(req.params.id);
  if (!drv) return res.status(404).json({ error: "Driver not found" });

  const { lat, lng, clear } = req.body || {};
  if (clear || drv.currentStatus !== "AVAILABLE") {
    drv.liveLocation = null;
  } else if (typeof lat === "number" && typeof lng === "number") {
    drv.liveLocation = {
      lat,
      lng,
      updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
  }
  db.prepare("UPDATE drivers SET data_json = ? WHERE id = ?").run(JSON.stringify(drv), drv.id);
  broadcast("drivers");
  res.json({ success: true, driver: drv });
});

app.patch('/api/drivers/:id/verify', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  if (currentUser.role !== 'admin') return res.status(403).json({ error: 'Admin access required.' });

  const adminUniv = getAdminUniversity(currentUser.id);
  const drv = getDriverById(req.params.id);
  if (!drv) return res.status(404).json({ error: 'Driver not found' });
  if (!adminUniv || drv.universityId !== adminUniv.id) {
    return res.status(403).json({ error: 'Only the admin of this university can verify its drivers.' });
  }

  drv.verifiedByProctor = !drv.verifiedByProctor;
  if (drv.verifiedByProctor && drv.currentStatus === 'OFFLINE') {
    drv.currentStatus = 'AVAILABLE';
  }
  db.prepare('UPDATE drivers SET data_json = ? WHERE id = ?').run(JSON.stringify(drv), drv.id);
  broadcast('all');
  res.json({ success: true, driver: drv });
});

app.post('/api/drivers/:id/reviews', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const drv = getDriverById(req.params.id);
  if (!drv) return res.status(404).json({ error: 'Driver not found' });
  const alreadyRated = drv.reviews.some(
    (r) => r.studentId === currentUser.id || (r.studentRollNo && r.studentRollNo === currentUser.rollNo)
  );
  if (alreadyRated) {
    return res.status(409).json({ success: false, error: "You have already rated this driver." });
  }
  const { rating, comment } = req.body || {};
  const newReview = {
    studentId: currentUser.id,
    id: `rev-${Date.now()}`,
    studentName: currentUser.name,
    studentRollNo: currentUser.rollNo,
    rating: Number(rating) || 5,
    comment: String(comment || ''),
    date: new Date().toISOString().split('T')[0],
  };
  drv.reviews = [newReview, ...drv.reviews];
  const avg = drv.reviews.reduce((sum, r) => sum + r.rating, 0) / drv.reviews.length;
  drv.rating = Number(avg.toFixed(1));
  db.prepare('UPDATE drivers SET data_json = ? WHERE id = ?').run(JSON.stringify(drv), drv.id);
  broadcast('drivers');
  res.json({ success: true, driver: drv });
});


// ── Sell Tickets Routes ──────────────────────────────────────────
app.post("/api/tickets", (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const t = req.body || {};
  if (!t.title || !t.validDate || !t.offeredPrice) {
    return res.status(400).json({ success: false, error: "Ticket title, valid date, and offered price are required." });
  }
  const newTicket = {
    id: `tkt-${Date.now()}`,
    universityId: currentUser.universityId,
    sellerId: currentUser.id,
    sellerName: currentUser.name,
    contactPhone: t.contactPhone || currentUser.phone,
    title: String(t.title).trim(),
    category: t.category || "Bus",
    routeOrVenue: t.routeOrVenue ? String(t.routeOrVenue).trim() : "",
    validDate: t.validDate,
    originalPrice: Number(t.originalPrice) || Number(t.offeredPrice),
    offeredPrice: Number(t.offeredPrice),
    quantity: Math.max(1, Number(t.quantity) || 1),
    description: String(t.description || "").trim(),
    status: "AVAILABLE",
    createdAt: "Just now",
  };
  db.prepare("INSERT INTO tickets (id, data_json, created_at) VALUES (?, ?, ?)")
    .run(newTicket.id, JSON.stringify(newTicket), new Date().toISOString());
  broadcast("tickets");
  res.status(201).json({ success: true, ticket: newTicket });
});

app.patch("/api/tickets/:id/toggle", (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const row = db.prepare("SELECT data_json FROM tickets WHERE id = ?").get(req.params.id);
  if (!row) return res.status(404).json({ error: "Ticket not found" });
  const t = JSON.parse(row.data_json);
  t.status = t.status === "AVAILABLE" ? "SOLD" : "AVAILABLE";
  db.prepare("UPDATE tickets SET data_json = ? WHERE id = ?").run(JSON.stringify(t), t.id);
  broadcast("tickets");
  res.json({ success: true, ticket: t });
});

app.delete("/api/tickets/:id", (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  db.prepare("DELETE FROM tickets WHERE id = ?").run(req.params.id);
  broadcast("tickets");
  res.json({ success: true });
});

// ── Lost & Found Routes ──────────────────────────────────────────
app.post('/api/lost-found', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const itemData = req.body || {};
  const newItem = {
    ...itemData,
    id: `lost-${Date.now()}`,
    universityId: currentUser.universityId,
    reporterId: currentUser.id,
    contactName: currentUser.name,
    status: 'OPEN',
    createdAt: 'Just now',
  };
  db.prepare('INSERT INTO lost_items (id, data_json, created_at) VALUES (?, ?, ?)')
    .run(newItem.id, JSON.stringify(newItem), new Date().toISOString());
  broadcast('lostfound');
  res.status(201).json({ success: true, item: newItem });
});

app.patch('/api/lost-found/:id/toggle', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const row = db.prepare('SELECT data_json FROM lost_items WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Item not found' });
  const item = JSON.parse(row.data_json);
  item.status = item.status === 'OPEN' ? 'RESOLVED' : 'OPEN';
  db.prepare('UPDATE lost_items SET data_json = ? WHERE id = ?').run(JSON.stringify(item), item.id);
  broadcast('lostfound');
  res.json({ success: true, item });
});

// ── Notifications Routes ─────────────────────────────────────────
app.patch('/api/notifications/:id/read', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const row = db.prepare('SELECT data_json FROM notifications WHERE id = ?').get(req.params.id);
  if (!row) return res.status(404).json({ error: 'Not found' });
  const n = JSON.parse(row.data_json);
  n.read = true;
  db.prepare('UPDATE notifications SET data_json = ? WHERE id = ?').run(JSON.stringify(n), n.id);
  broadcast('notifications');
  res.json({ success: true });
});

app.post('/api/notifications/read-all', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  const rows = db.prepare('SELECT id, data_json FROM notifications WHERE user_id = ?').all(currentUser.id);
  const upd = db.prepare('UPDATE notifications SET data_json = ? WHERE id = ?');
  for (const r of rows) {
    const n = JSON.parse(r.data_json);
    n.read = true;
    upd.run(JSON.stringify(n), r.id);
  }
  broadcast('notifications');
  res.json({ success: true });
});

app.delete('/api/notifications/:id', (req, res) => {
  const currentUser = requireAuth(req, res);
  if (!currentUser) return;
  db.prepare('DELETE FROM notifications WHERE id = ?').run(req.params.id);
  broadcast('notifications');
  res.json({ success: true });
});

// ── Serve Built Frontend in Production ───────────────────────────
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 UniRide Full-Stack Server running at http://localhost:${PORT}`);
});
