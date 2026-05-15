# EDURYX — Learn AI. Build the Future.

Official website for **Eduryx** — an AI training platform offering industry-recognised programs for students across India.

Live at: [eduryx.com](https://eduryx.com)

---

## Project Structure

```
eduryx-main/
├── client/                    # Frontend — static HTML/CSS/JS
│   ├── index.html             # Main landing page
│   ├── css/
│   │   └── main.css           # All styles (design tokens, layout, components)
│   ├── js/
│   │   └── app.js             # All JS (forms, chatbot, animations, Lenis scroll)
│   ├── assets/                # Images (instructor photo, student testimonials)
│   └── Logo/                  # Brand logo files (PNG variants)
│
├── server/                    # Backend — Node.js + Express
│   ├── server.js              # Local dev server (serves client/ + mounts API routes)
│   ├── routes/
│   │   ├── contact.js         # POST /api/contact — "Send us a Message" form
│   │   └── enroll.js          # POST /api/enroll  — "Reserve Your Seat" form
│   ├── middleware/
│   │   └── mailer.js          # Shared Nodemailer transporter (Zoho SMTP)
│   └── package.json           # Server dependencies
│
├── api/
│   └── index.js               # Vercel serverless entry point (imports shared routes)
│
├── package.json               # Root dependencies (used by Vercel for bundling)
├── vercel.json                # Vercel config — outputDirectory: client, API rewrites
└── .gitignore
```

---

## Features

- **Landing page** — Hero, programs, curriculum, pricing, testimonials, FAQ
- **Contact form** — Sends admin notification + auto-reply to user via Zoho SMTP
- **Enrollment form** — Sends admin notification + confirmation email to student
- **AI Chatbot** — Keyword-based knowledge base covering programs, fees, batch dates
- **Lenis smooth scroll** — Fluid scroll animations throughout
- **Toast notifications** — Success/error feedback on form submissions
- **Rate limiting** — 10 submissions per IP per 15 minutes (both forms)
- **Input sanitisation & validation** — Server-side on all fields
- **Responsive** — Mobile-first design

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JS |
| Smooth Scroll | [Lenis](https://github.com/darkroomengineering/lenis) v1.1.13 |
| Fonts | Google Fonts (Inter, Plus Jakarta Sans, Sora) |
| Backend | Node.js, Express |
| Email | Nodemailer + Zoho SMTP |
| Rate Limiting | express-rate-limit |
| Hosting | Vercel (frontend + serverless API) |

---

## Getting Started (Local Development)

### 1. Clone the repo

```bash
git clone https://github.com/srivardhan-kondu/Eduryx.git
cd Eduryx
```

### 2. Install dependencies

```bash
# Root dependencies (used by Vercel serverless)
npm install

# Server dependencies (used for local dev)
cd server && npm install && cd ..
```

### 3. Create the environment file

Create `server/.env`:

```env
SMTP_HOST=smtp.zoho.in
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your@zoho-email.com
SMTP_PASS=your-zoho-password
TO_EMAIL=contact@eduryx.com
PORT=3001
```

### 4. Run the development server

```bash
npm run dev
# or
cd server && node server.js
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

---

## API Endpoints

### `POST /api/contact`

Handles the **"Send us a Message"** form.

**Request body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "message": "I want to know more about your programs."
}
```

**Response:**
```json
{ "success": true, "message": "Thank you! Your message has been sent." }
```

Sends:
- Admin notification to `TO_EMAIL`
- Auto-reply confirmation to the user

---

### `POST /api/enroll`

Handles the **"Reserve Your Seat"** enrollment form.

**Request body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "9876543210",
  "program": "8-Week AI Engineer Track",
  "college": "JNTU Hyderabad",
  "notes": "Optional notes"
}
```

**Response:**
```json
{ "success": true, "message": "You're on the list! Check your email." }
```

Sends:
- Admin notification with full enrollment details
- Seat confirmation email to the student

---

### `GET /api/health`

Returns server status.

```json
{ "status": "ok", "service": "Eduryx Email Server", "time": "..." }
```

---

## Deployment (Vercel)

The project is configured for zero-config Vercel deployment.

1. Connect the GitHub repo to Vercel
2. Add these **Environment Variables** in Vercel project settings:

| Variable | Value |
|---|---|
| `SMTP_HOST` | `smtp.zoho.in` |
| `SMTP_PORT` | `465` |
| `SMTP_SECURE` | `true` |
| `SMTP_USER` | your Zoho email |
| `SMTP_PASS` | your Zoho password |
| `TO_EMAIL` | `contact@eduryx.com` |

3. Deploy — Vercel serves `client/` as the frontend and routes all `/api/*` requests to `api/index.js`.

---

## Programs Offered

| Program | Duration | Price |
|---|---|---|
| Graduation AI Program (BA/BSc/BCom) | 4 Weeks | ₹3,000 |
| B.Tech AI Program | 4 Weeks | ₹8,000 |
| AI Engineer Track | 8 Weeks | ₹20,000 |

Next batch starts: **June 2026** · 25 seats per batch

---

## Contact

- Email: [contact@eduryx.com](mailto:contact@eduryx.com)
- WhatsApp: [+91 73372 22775](https://wa.me/917337222775)
- Website: [eduryx.com](https://eduryx.com)
