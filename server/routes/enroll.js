/* ═══════════════════════════════════════════════════════════════
   POST /api/enroll
   Fields: firstName, lastName, email, phone, program, college, notes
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
    const { firstName, lastName, email, phone, program, college, notes } = req.body;

    /* — Validation — */
    const errors = [];
    if (!firstName || sanitize(firstName).length < 2) errors.push('First name is required.');
    if (!lastName  || sanitize(lastName).length < 2)  errors.push('Last name is required.');
    if (!email     || !isValidEmail(email))            errors.push('Please enter a valid email address.');
    if (!phone     || !isValidPhone(phone))            errors.push('Please enter a valid phone number.');
    if (!program   || sanitize(program).length < 3)   errors.push('Please select a program.');

    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0], errors });
    }

    const safeFirst   = sanitize(firstName);
    const safeLast    = sanitize(lastName);
    const safeEmail   = sanitize(email);
    const safePhone   = sanitize(phone);
    const safeProgram = sanitize(program);
    const safeCollege = sanitize(college || 'Not provided');
    const safeNotes   = sanitize(notes   || 'None');

    /* — Email to Admin — */
    const adminMail = {
      from: `"Eduryx Website" <${process.env.SMTP_USER}>`,
      to:   process.env.TO_EMAIL || 'contact@eduryx.com',
      replyTo: safeEmail,
      subject: `🎓 New Seat Reservation — ${safeFirst} ${safeLast}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Inter, Arial, sans-serif; background: #f8fafc; margin: 0; padding: 0; }
            .wrap { max-width: 600px; margin: 32px auto; background: #fff; border-radius: 12px;
                    border: 1px solid #eef2f7; overflow: hidden; }
            .header { background: linear-gradient(135deg, #12355B 0%, #0D2948 100%); padding: 28px 32px; }
            .header h1 { color: #fff; font-size: 20px; margin: 0; }
            .header p  { color: rgba(255,255,255,.6); font-size: 13px; margin: 4px 0 0; }
            .body { padding: 32px; }
            .field { margin-bottom: 18px; padding-bottom: 18px; border-bottom: 1px solid #f1f5f9; }
            .field:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
            .field label { display: block; font-size: 11px; font-weight: 700; letter-spacing: .08em;
                           text-transform: uppercase; color: #667085; margin-bottom: 5px; }
            .field .val { font-size: 15px; color: #0A1423; font-weight: 500; }
            .program-badge { display: inline-block; background: rgba(212,160,23,.12); color: #8B6914;
                             padding: 5px 14px; border-radius: 99px; font-size: 13px; font-weight: 700; }
            .footer { padding: 20px 32px; border-top: 1px solid #eef2f7;
                      font-size: 12px; color: #667085; text-align: center; }
          </style>
        </head>
        <body>
          <div class="wrap">
            <div class="header">
              <h1>🎓 New Seat Reservation</h1>
              <p>Received on ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST · June 2026 Batch</p>
            </div>
            <div class="body">
              <div class="field">
                <label>Full Name</label>
                <div class="val">${safeFirst} ${safeLast}</div>
              </div>
              <div class="field">
                <label>Email Address</label>
                <div class="val"><a href="mailto:${safeEmail}" style="color:#12355B;">${safeEmail}</a></div>
              </div>
              <div class="field">
                <label>Phone Number</label>
                <div class="val">${safePhone}</div>
              </div>
              <div class="field">
                <label>Selected Program</label>
                <div class="val"><span class="program-badge">${safeProgram}</span></div>
              </div>
              <div class="field">
                <label>College / University</label>
                <div class="val">${safeCollege}</div>
              </div>
              <div class="field">
                <label>Additional Notes</label>
                <div class="val" style="font-weight:400;color:#374151;line-height:1.65;">${safeNotes.replace(/\n/g, '<br>')}</div>
              </div>
            </div>
            <div class="footer">
              <strong>Action needed:</strong> Contact ${safeFirst} within 24 hours to confirm seat &amp; share batch details.
            </div>
          </div>
        </body>
        </html>
      `,
      text: `New Enrollment:\n${safeFirst} ${safeLast}\nEmail: ${safeEmail}\nPhone: ${safePhone}\nProgram: ${safeProgram}\nCollege: ${safeCollege}\nNotes: ${safeNotes}`,
    };

    /* — Auto-Reply to Student — */
    const studentReply = {
      from: `"Eduryx Team" <${process.env.SMTP_USER}>`,
      to:   safeEmail,
      subject: `🎓 Seat Reserved! Welcome to Eduryx, ${safeFirst}`,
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
            .header .icon { font-size: 36px; margin-bottom: 12px; }
            .header h1 { color: #fff; font-size: 22px; margin: 0 0 8px; }
            .header p  { color: rgba(255,255,255,.7); font-size: 14px; margin: 0; }
            .body { padding: 32px; }
            .body p { font-size: 15px; color: #374151; line-height: 1.7; margin-bottom: 16px; }
            .program-box { background: rgba(212,160,23,.07); border: 1px solid rgba(212,160,23,.25);
                           border-radius: 10px; padding: 16px 20px; margin: 20px 0; }
            .program-box .label { font-size: 11px; font-weight: 700; letter-spacing: .08em;
                                  text-transform: uppercase; color: #667085; margin-bottom: 5px; }
            .program-box .name { font-size: 16px; font-weight: 700; color: #12355B; }
            .steps { counter-reset: step; margin: 20px 0; }
            .step { display: flex; gap: 14px; align-items: flex-start; margin-bottom: 14px; }
            .step-num { width: 28px; height: 28px; border-radius: 50%; background: #12355B;
                        color: #fff; font-size: 13px; font-weight: 700; display: flex;
                        align-items: center; justify-content: center; flex-shrink: 0; }
            .step-text { font-size: 14px; color: #374151; line-height: 1.6; padding-top: 4px; }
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
              <div class="icon">🎓</div>
              <h1>You're on the list, ${safeFirst}!</h1>
              <p>Your seat reservation has been received.</p>
            </div>
            <div class="body">
              <p>Hi <strong>${safeFirst}</strong>,</p>
              <p>Thank you for enrolling with <strong>Eduryx</strong>! We're thrilled to have you. Your seat has been reserved for the <strong>June 2026 batch</strong>.</p>
              <div class="program-box">
                <div class="label">Selected Program</div>
                <div class="name">${safeProgram}</div>
              </div>
              <p><strong>What happens next?</strong></p>
              <div class="steps">
                <div class="step">
                  <div class="step-num">1</div>
                  <div class="step-text">Our team will call or email you within <strong>24 hours</strong> to confirm your seat.</div>
                </div>
                <div class="step">
                  <div class="step-num">2</div>
                  <div class="step-text">You'll receive batch schedule, payment details, and WhatsApp group link.</div>
                </div>
                <div class="step">
                  <div class="step-num">3</div>
                  <div class="step-text">Complete payment to officially secure your spot (only <strong>25 seats available</strong>).</div>
                </div>
              </div>
              <p>For urgent queries, reach us on WhatsApp:</p>
              <div class="cta">
                <a href="https://wa.me/917337222775?text=Hi%20EDURYX%2C%20I%20just%20enrolled%20in%20the%20${encodeURIComponent(safeProgram)}%20program" target="_blank">
                  💬 Chat on WhatsApp
                </a>
              </div>
            </div>
            <div class="footer">
              © 2026 EDURYX · <a href="mailto:contact@eduryx.com" style="color:#12355B;">contact@eduryx.com</a><br>
              You are receiving this because you submitted an enrollment form on eduryx.com
            </div>
          </div>
        </body>
        </html>
      `,
    };

    await transporter.sendMail(adminMail);
    await transporter.sendMail(studentReply);

    console.log(`✅ Enrollment: ${safeFirst} ${safeLast} — ${safeProgram}`);

    return res.status(200).json({
      success: true,
      message: "You're on the list! Check your email. Our team will reach out within 24 hours.",
    });

  } catch (err) {
    console.error('❌ /api/enroll error:', err.message);
    return res.status(500).json({
      success: false,
      message: 'Something went wrong. Please try again or email us at contact@eduryx.com.',
    });
  }
});

module.exports = router;
