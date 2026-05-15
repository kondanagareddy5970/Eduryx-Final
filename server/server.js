/* ═══════════════════════════════════════════════════════════════
   Eduryx — Local Development Server
   Node.js + Express
   - Serves static frontend from ../client/
   - Mounts API routes from ./routes/
   Endpoints:
     POST /api/contact   → "Send us a Message" form
     POST /api/enroll    → "Reserve Your Seat" form
     GET  /api/health    → Health check
═══════════════════════════════════════════════════════════════ */

require('dotenv').config({ path: require('path').join(__dirname, '.env') });
const path        = require('path');
const express     = require('express');
const cors        = require('cors');
const transporter = require('./middleware/mailer');

const contactRoute = require('./routes/contact');
const enrollRoute  = require('./routes/enroll');

const app  = express();
const PORT = process.env.PORT || 5000;

/* ── Middleware ─────────────────────────────────────────────── */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://localhost:5000',
    'http://127.0.0.1:3000',
    'http://127.0.0.1:5000',
    // Add your production domain here:
    // 'https://eduryx.com',
    // 'https://www.eduryx.com'
  ],
  methods: ['POST', 'GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

/* ── Serve Static Frontend ──────────────────────────────────── */
const clientDir = path.join(__dirname, '..', 'client');
app.use(express.static(clientDir));

/* ── API Routes ─────────────────────────────────────────────── */
app.use('/api/contact', contactRoute);
app.use('/api/enroll',  enrollRoute);

/* ── Health Check ────────────────────────────────────────────── */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Eduryx Email Server', time: new Date().toISOString() });
});

/* ── Fallback: serve index.html for unmatched routes ─────────── */
app.get('*', (req, res) => {
  res.sendFile(path.join(clientDir, 'index.html'));
});

/* ── Verify SMTP + Start Server ─────────────────────────────── */
transporter.verify((err) => {
  if (err) {
    console.error('❌ SMTP connection failed:', err.message);
    console.error('   Check your .env credentials (SMTP_USER, SMTP_PASS)');
  } else {
    console.log('✅ SMTP connected — ready to send emails');
  }
});

app.listen(PORT, () => {
  console.log(`\n🚀 Eduryx server running on http://localhost:${PORT}`);
  console.log(`   Serving frontend from: ${clientDir}`);
  console.log(`   POST /api/contact  — Contact form`);
  console.log(`   POST /api/enroll   — Enrollment form`);
  console.log(`   GET  /api/health   — Health check\n`);
});
