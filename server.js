require('dotenv').config();
const express = require('express');
const session = require('express-session');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ── Valid users ───────────────────────────────────────────────
const USERS = [
  { email: 'phanphucchanh06102006@gmail.com', password: '1234' },
  { email: 'alice@shop.com',                  password: '1234' },
  { email: 'test@test.com',                   password: '1234' },
];

// ── Nodemailer (Gmail SMTP) ───────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ── Middleware ────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, maxAge: 10 * 60 * 1000 },
}));

// ── Helper: generate 6-digit code ────────────────────────────
function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

// ── POST /api/login ───────────────────────────────────────────
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.json({ success: false, message: 'Please enter email and password.' });

  const user = USERS.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user)
    return res.json({ success: false, message: 'Invalid email or password.' });

  const code = generateCode();
  req.session.pending = { email: user.email, code, expiresAt: Date.now() + 5 * 60000 };

  // Send email
  try {
    await transporter.sendMail({
      from: `"Alice E-Commerce" <${process.env.GMAIL_USER}>`,
      to: user.email,
      subject: 'Your verification code',
      text: `Your verification code is: ${code}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border:1px solid #ddd;border-radius:8px">
          <h2 style="color:#1a1a2e">Alice's E-Commerce</h2>
          <p>You need to provide the following code to login.</p>
          <div style="font-size:32px;font-weight:bold;letter-spacing:8px;color:#e94560;padding:20px;background:#f8f8f8;border-radius:6px;text-align:center;margin:20px 0">
            ${code}
          </div>
          <p style="color:#888;font-size:13px">This code expires in 5 minutes. If you did not request this, ignore this email.</p>
        </div>`,
    });
    console.log(`[2FA] Code sent to ${user.email}: ${code}`);
    res.json({ success: true });
  } catch (err) {
    console.error('[2FA] Email error:', err.message);
    // Dev fallback — show code in response if email fails
    res.json({ success: true, devCode: code, warning: 'Email failed — use devCode for testing.' });
  }
});

// ── POST /api/verify ──────────────────────────────────────────
app.post('/api/verify', (req, res) => {
  const { code } = req.body;
  const pending = req.session.pending;

  if (!pending)
    return res.json({ success: false, message: 'Session expired. Please log in again.' });

  if (Date.now() > pending.expiresAt) {
    req.session.pending = null;
    return res.json({ success: false, message: 'Code expired. Please log in again.' });
  }

  if (code !== pending.code)
    return res.json({ success: false, message: 'Wrong code.' });

  req.session.pending = null;
  req.session.user = { email: pending.email };
  res.json({ success: true });
});

// ── POST /api/logout ──────────────────────────────────────────
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ success: true }));
});

// ── Start ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n  Simple MFA running at http://localhost:${PORT}`);
  console.log(`  Gmail: ${process.env.GMAIL_USER || 'NOT SET'}`);
  console.log(`  Users: ${USERS.map(u => u.email).join(', ')}\n`);
});
