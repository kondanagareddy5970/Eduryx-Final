/* ═══════════════════════════════════════════════════════════════
   Eduryx — Vercel Serverless Entry Point
   Imports shared route handlers from ../server/routes/
   Vercel routes all /api/* requests here via vercel.json rewrite.
═══════════════════════════════════════════════════════════════ */

require('dotenv').config();
const express = require('express');
const cors    = require('cors');

const contactRoute = require('../server/routes/contact');
const enrollRoute  = require('../server/routes/enroll');

const app = express();

/* ── Middleware ─────────────────────────────────────────────── */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(cors({
  origin: '*', // Vercel handles domain restriction via environment
  methods: ['POST', 'GET', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));

/* ── API Routes ─────────────────────────────────────────────── */
app.use('/api/contact', contactRoute);
app.use('/api/enroll',  enrollRoute);

/* ── Health Check ────────────────────────────────────────────── */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: 'Eduryx API', time: new Date().toISOString() });
});

module.exports = app;
