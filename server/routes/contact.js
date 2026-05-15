/* ═══════════════════════════════════════════════════════════════
   POST /api/contact
   Fields: name, email, phone, message
═══════════════════════════════════════════════════════════════ */

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const express    = require('express');
const rateLimit  = require('express-rate-limit');
const transporter = require('../middleware/mailer');

const router = express.Router();

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: { success: false, message: 'Too many submissions. Please try again in 15 minutes.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/* ── Validation Helpers ─────────────────────────────────────── */
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const isValidPhone = (phone) => /^[\d\s\+\-\(\)]{7,20}$/.test(phone);
const sanitize     = (str)   => String(str || '').trim().replace(/[<>]/g, '');

router.post('/', formLimiter, async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    /* — Validation — */
    const errors = [];
    if (!name    || sanitize(name).length < 2)   errors.push('Name must be at least 2 characters.');
    if (!email   || !isValidEmail(email))         errors.push('Please enter a valid email address.');
    if (!phone   || !isValidPhone(phone))         errors.push('Please enter a valid phone number.');
    if (!message || sanitize(message).length < 5) errors.push('Message must be at least 5 characters.');

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const safeName    = sanitize(name);
    const safeEmail   = sanitize(email);
    const safePhone   = sanitize(phone);
    const safeMessage = sanitize(message);

    /* — Email to Admin (contact@eduryx.com) — */
    const adminMail = {
      from: `"Eduryx Website" <${process.env.SMTP_USER}>`,
      to:   process.env.TO_EMAIL || 'contact@eduryx.com',
      replyTo: safeEmail,
      subject: `📬 New Contact Message from ${safeName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Inter, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 0; }
            .wrap { max-width: 600px; margin: 32px auto; background: #fff; border-radius: 12px;
                    border: 1px solid #eef2f7; overflow: hidden; }
            .header { background: #12355B; padding: 28px 32px; }
            .header h1 { color: #fff; font-size: 20px; margin: 0; }
            .header p  { color: rgba(255,255,255,.6); font-size: 13px; margin: 4px 0 0; }
            .body { padding: 32px; }
            .field { margin-bottom: 20px; }
            .field label { display: block; font-size: 11px; font-weight: 700; letter-spacing: .08em;
                           text-transform: uppercase; color: #667085; margin-bottom: 6px; }
            .field .val { font-size: 15px; color: #0A1423; font-weight: 500; }
            .message-box { background: #f8fafc; border: 1px solid #eef2f7; border-radius: 8px;
                           padding: 16px; font-size: 15px; color: #0A1423; line-height: 1.65; }
            .footer { padding: 20px 32px; border-top: 1px solid #eef2f7;
                      font-size: 12px; color: #667085; text-align: center; }
            .badge { display: inline-block; background: rgba(212,160,23,.12); color: #8B6914;
                     padding: 3px 10px; border-radius: 99px; font-size: 11px; font-weight: 700; }
          </style>
        </head>
        <body>
          <div class="wrap">
            <div class="header">
              <h1>📬 New Contact Form Submission</h1>
              <p>Received on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST</p>
            </div>
            <div class="body">
              <div class="field">
                <label>Name</label>
                <div class="val">${safeName}</div>
              </div>
              <div class="field">
                <label>Email</label>
                <div class="val"><a href="mailto:${safeEmail}" style="color:#12355B;">${safeEmail}</a></div>
              </div>
              <div class="field">
                <label>Phone Number</label>
                <div class="val">${safePhone}</div>
              </div>
              <div class="field">
                <label>Message</label>
                <div class="message-box">${safeMessage.replace(/\n/g, '<br>')}</div>
              </div>
            </div>
            <div class="footer">
              <span class="badge">EDURYX</span> · Submitted via website contact form<br>
              Reply directly to this email to respond to ${safeName}.
            </div>
          </div>
        </body>
        </html>
      `,
      text: `New Contact from: ${safeName}\nEmail: ${safeEmail}\nPhone: ${safePhone}\n\nMessage:\n${safeMessage}`,
    };

    /* — Auto-Reply to User — */
    const userReply = {
      from: `"Eduryx Team" <${process.env.SMTP_USER}>`,
      to:   safeEmail,
      subject: `We received your message, ${safeName.split(' ')[0]}! ✅`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Inter, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 0; }
            .wrap { max-width: 560px; margin: 32px auto; background: #fff; border-radius: 12px;
                    border: 1px solid #eef2f7; overflow: hidden; }
            .header { background: linear-gradient(135deg, #12355B 0%, #0D2948 100%);
                      padding: 36px 32px; text-align: center; }
            .header h1 { color: #fff; font-size: 22px; margin: 0 0 8px; }
            .header p  { color: rgba(255,255,255,.7); font-size: 14px; margin: 0; }
            .body { padding: 32px; }
            .body p { font-size: 15px; color: #374151; line-height: 1.7; margin-bottom: 16px; }
            .highlight { background: rgba(212,160,23,.08); border-left: 3px solid #D4A017;
                         border-radius: 0 8px 8px 0; padding: 14px 16px; margin: 20px 0; }
            .highlight p { margin: 0; font-size: 14px; color: #374151; }
            .cta { display: block; text-align: center; margin: 24px 0; }
            .cta a { background: #12355B; color: #fff; text-decoration: none; padding: 13px 28px;
                     border-radius: 8px; font-weight: 700; font-size: 14px; }
            .footer { padding: 20px 32px; border-top: 1px solid #eef2f7;
                      font-size: 12px; color: #9ca3af; text-align: center; }
          </style>
        </head>
        <body>
          <div class="wrap">
            <div class="header">
              <h1>Message Received! ✅</h1>
              <p>We'll get back to you within 24 hours.</p>
            </div>
            <div class="body">
              <p>Hi <strong>${safeName.split(' ')[0]}</strong>,</p>
              <p>Thank you for reaching out to <strong>Eduryx</strong>. We've received your message and our team will respond within <strong>24 hours</strong>.</p>
              <div class="highlight">
                <p><strong>Your message:</strong><br>"${safeMessage.substring(0, 200)}${safeMessage.length > 200 ? '…' : ''}"</p>
              </div>
              <p>While you wait, feel free to explore our AI programs or chat with us on WhatsApp for immediate help.</p>
              <div class="cta">
                <a href="https://wa.me/917337222775?text=Hi%20EDURYX%2C%20I%20have%20a%20question" target="_blank">
                  💬 Chat on WhatsApp
                </a>
              </div>
            </div>
            <div class="footer">
              © 2026 EDURYX · <a href="mailto:contact@eduryx.com" style="color:#12355B;">contact@eduryx.com</a>
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(adminMail);
    await transporter.sendMail(userReply);

    console.log(`✅ Contact form: email sent from ${safeEmail} (${safeName})`);

    return res.status(200).json({
      success: true,
      message: "Thank you! Your message has been sent. We'll get back to you shortly.",
    });

  } catch (err) {
    console.error('❌ /api/contact error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again or email us at contact@eduryx.com.',
    });
  }
});

module.exports = router;
