    /* ── Scroll animation ─────────────────────────────────── */
    const obs = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -36px 0px' });
    document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));

    /* ── Stagger animation ────────────────────────────────── */
    const obsS = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); obsS.unobserve(e.target); } }), { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    document.querySelectorAll('.stagger').forEach(el => obsS.observe(el));

    /* ── Sticky CTA: hide near enroll form ────────────────── */
    const stickyEl = document.getElementById('stickyCta');
    if (stickyEl) { const enrollEl = document.getElementById('enroll'); window.addEventListener('scroll', () => { if (!enrollEl) return; const t = enrollEl.getBoundingClientRect().top; stickyEl.style.opacity = t < 200 ? '0' : '1'; stickyEl.style.pointerEvents = t < 200 ? 'none' : 'all'; }, { passive: true }); }


    /* ── Program tabs ─────────────────────────────────────── */
    function switchProgram(id, btn) {
      document.querySelectorAll('.prog-panel').forEach(p => p.classList.remove('active'));
      document.querySelectorAll('.prog-tab').forEach(b => b.classList.remove('active'));
      document.getElementById('panel-' + id).classList.add('active');
      btn.classList.add('active');
    }

    /* ── Pre-select program in form ───────────────────────── */
    function preselectProgram(name) {
      const sel = document.getElementById('program');
      for (let i = 0; i < sel.options.length; i++) {
        if (sel.options[i].text.startsWith(name.split(' ').slice(0, 3).join(' '))) {
          sel.selectedIndex = i; break;
        }
      }
      setTimeout(() => document.getElementById('enroll').scrollIntoView({ behavior: 'smooth' }), 10);
    }

    /* ══════════════════════════════════════════════════════
       BACKEND URL — change this if you deploy the server
       elsewhere (e.g. https://api.eduryx.com)
    ══════════════════════════════════════════════════════ */
    const API_BASE = '/api';

    /* ── Toast notification system ───────────────────────── */
    (function buildToast() {
      const style = document.createElement('style');
      style.textContent = `
        #edx-toast-wrap {
          position: fixed; bottom: 28px; right: 28px; z-index: 9999;
          display: flex; flex-direction: column; gap: 10px; pointer-events: none;
        }
        .edx-toast {
          display: flex; align-items: center; gap: 12px;
          background: #12355B; color: #fff;
          padding: 14px 20px; border-radius: 10px;
          font-size: 14px; font-weight: 500; line-height: 1.4;
          box-shadow: 0 8px 24px rgba(0,0,0,.18);
          transform: translateX(120%); opacity: 0;
          transition: transform .35s cubic-bezier(.22,1,.36,1), opacity .35s ease;
          pointer-events: auto; max-width: 340px;
        }
        .edx-toast.show { transform: translateX(0); opacity: 1; }
        .edx-toast.success .edx-ti { color: #4ade80; }
        .edx-toast.error   { background: #7f1d1d; }
        .edx-toast.error   .edx-ti { color: #fca5a5; }
        .edx-ti { font-size: 18px; flex-shrink: 0; }
        @media(max-width:480px){
          #edx-toast-wrap { bottom:80px; right:12px; left:12px; }
          .edx-toast { max-width:100%; }
        }
      `;
      document.head.appendChild(style);
      const wrap = document.createElement('div');
      wrap.id = 'edx-toast-wrap';
      document.body.appendChild(wrap);
    })();

    function showToast(msg, type = 'success', duration = 4500) {
      const wrap = document.getElementById('edx-toast-wrap');
      const t = document.createElement('div');
      t.className = `edx-toast ${type}`;
      t.innerHTML = `<span class="edx-ti">${type === 'success' ? '✅' : '❌'}</span><span>${msg}</span>`;
      wrap.appendChild(t);
      requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('show')));
      setTimeout(() => {
        t.classList.remove('show');
        setTimeout(() => t.remove(), 400);
      }, duration);
    }

    /* ── Loading state helpers ───────────────────────────── */
    function setLoading(btn, isLoading, originalHTML) {
      if (isLoading) {
        btn.disabled = true;
        btn.dataset.orig = btn.innerHTML;
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation:spin .8s linear infinite"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg> Sending…`;
        if (!document.getElementById('edx-spin-style')) {
          const s = document.createElement('style');
          s.id = 'edx-spin-style';
          s.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
          document.head.appendChild(s);
        }
      } else {
        btn.disabled = false;
        btn.innerHTML = btn.dataset.orig || originalHTML;
      }
    }

    /* ── Contact Form Submit ──────────────────────────────── */
    async function submitContactForm(e) {
      e.preventDefault();
      const form = document.getElementById('contactForm');
      const success = document.getElementById('contactSuccess');
      const errDiv = document.getElementById('contactError');
      const btn = form.querySelector('button[type="submit"]');

      const name = document.getElementById('cname').value.trim();
      const email = document.getElementById('cemail').value.trim();
      const phone = document.getElementById('cphone').value.trim();
      const message = document.getElementById('cmessage').value.trim();

      errDiv.style.display = 'none';
      setLoading(btn, true);

      try {
        const res = await fetch(`${API_BASE}/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, phone, message }),
        });
        const data = await res.json();

        if (data.success) {
          form.style.display = 'none';
          success.style.display = 'block';
          showToast('Message sent! We\'ll get back to you shortly.', 'success');
        } else {
          errDiv.textContent = data.message || 'Something went wrong. Please try again.';
          errDiv.style.display = 'block';
          showToast(data.message || 'Submission failed.', 'error');
          setLoading(btn, false);
        }
      } catch (err) {
        errDiv.textContent = 'Network error — please check your connection and try again.';
        errDiv.style.display = 'block';
        showToast('Could not reach server. Please try again.', 'error');
        setLoading(btn, false);
        console.error('Contact form error:', err);
      }
    }

    /* ── Enrollment Form Submit ───────────────────────────── */
    async function submitForm(e) {
      e.preventDefault();
      const form = document.getElementById('enrollForm');
      const success = document.getElementById('formSuccess');
      const btn = form.querySelector('button[type="submit"]');

      const firstName = document.getElementById('fname').value.trim();
      const lastName = document.getElementById('lname').value.trim();
      const email = document.getElementById('email').value.trim();
      const phone = document.getElementById('phone').value.trim();
      const program = document.getElementById('program').value.trim();
      const college = document.getElementById('college').value.trim();
      const notes = document.getElementById('message').value.trim();

      // Remove any previous inline error
      const prevErr = form.querySelector('.enroll-inline-error');
      if (prevErr) prevErr.remove();

      setLoading(btn, true);

      try {
        const res = await fetch(`${API_BASE}/enroll`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ firstName, lastName, email, phone, program, college, notes }),
        });
        const data = await res.json();

        if (data.success) {
          form.style.display = 'none';
          success.style.display = 'block';
          showToast('Seat reserved! Check your email for confirmation.', 'success', 6000);
        } else {
          const errEl = document.createElement('p');
          errEl.className = 'enroll-inline-error';
          errEl.style.cssText = 'color:#dc2626;font-size:13px;margin-top:12px;font-weight:600;';
          errEl.textContent = data.message || 'Submission failed. Please try again.';
          btn.insertAdjacentElement('afterend', errEl);
          showToast(data.message || 'Submission failed.', 'error');
          setLoading(btn, false);
        }
      } catch (err) {
        const errEl = document.createElement('p');
        errEl.className = 'enroll-inline-error';
        errEl.style.cssText = 'color:#dc2626;font-size:13px;margin-top:12px;font-weight:600;';
        errEl.textContent = 'Network error — please check your connection and try again.';
        btn.insertAdjacentElement('afterend', errEl);
        showToast('Could not reach server. Please try again.', 'error');
        setLoading(btn, false);
        console.error('Enrollment form error:', err);
      }
    }

    /* ── FAQ accordion ────────────────────────────────────── */
    function toggleFaq(btn) {
      const item = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    }

    /* ── Chatbot ──────────────────────────────────────────── */
    const KB = [
      { q: ['program', 'offer', 'course', 'what do you', 'which program'], a: 'We offer <strong>3 programs</strong>:<br>① 4-Week Graduation Program (BA/BSc/BCom) — ₹3,000<br>② 4-Week B.Tech AI Program — ₹8,000<br>③ 8-Week AI Engineer Track — ₹20,000<br><br>All include a certification. Which one interests you?' },
      { q: ['fee', 'price', 'cost', 'how much', '₹', 'rupee'], a: '💰 <strong>Program fees:</strong><br>• Graduation (4 wk): ₹3,000 (was ₹6,000)<br>• B.Tech (4 wk): ₹8,000 (was ₹16,000)<br>• AI Engineer (8 wk): ₹20,000 (was ₹40,000)<br><br>All 50% OFF. EMI available on request!' },
      { q: ['batch', 'start', 'when', 'june', 'date', 'schedule'], a: '📅 The next batch starts <strong>June 2026</strong>. Only 25 seats per batch — we recommend enrolling early to secure your spot!' },
      { q: ['certif', 'nasscom', 'certificate'], a: '✅ Yes! You receive an <strong>industry-recognised EDURYX certification</strong> aligned with NASSCOM standards. You can add it to your LinkedIn right after completing the program.' },
      { q: ['enroll', 'apply', 'register', 'join', 'sign up'], a: 'To enroll, just scroll up to the <strong>"Reserve Your Seat"</strong> form and fill in your details. Our team will reach out within 24 hours to confirm your seat. <a href="#enroll" style="color:var(--gold);font-weight:600;">Go to form →</a>' },
      { q: ['project', 'build', 'portfolio', 'github'], a: '🛠️ You\'ll build <strong>4+ real AI projects</strong> including an AI Chatbot with RAG, a Resume Analyzer, a Healthcare AI System and Automation Workflows — all hosted on GitHub for your portfolio.' },
      { q: ['internship', 'job', 'placement', 'career'], a: '🎯 Top performers in the 8-Week program get <strong>internship opportunities</strong> and career placement support, including resume review and mock interviews.' },
      { q: ['instructor', 'trainer', 'teacher', 'sonu', 'who'], a: '👨‍💻 Your instructor is <strong>Sonu Kumar</strong> — Founder of EDURYX, AI Researcher, Corporate AI Trainer with 10+ years experience, 100K+ learners, and research published in Nature & Frontiers.' },
      { q: ['btech', 'b.tech', 'engineering student', '1st year', '2nd year'], a: 'The <strong>4-Week B.Tech AI Program</strong> (₹8,000) is perfect for you! It covers Python fundamentals, logic building, intro to AI/ML, and prompt engineering. Great way to get ahead before or during college.' },
      { q: ['graduation', 'ba', 'bsc', 'bcom', 'arts', 'commerce', 'science'], a: 'The <strong>4-Week Graduation Program</strong> (₹3,000) is designed exactly for BA/BSc/BCom students — no coding background needed. You\'ll learn AI tools, Python basics and build simple AI projects.' },
      { q: ['8 week', 'eight week', 'advanced', 'engineer', 'ai engineer'], a: 'The <strong>8-Week AI Engineer Track</strong> (₹20,000) is our most complete program. You\'ll master RAG, LLMs, automation, build 4+ projects, get a GitHub portfolio, mentorship and internship support.' },
      { q: ['hi', 'hello', 'hey', 'hii', 'helo'], a: 'Hello! 👋 How can I help you today? You can ask about our programs, fees, batch dates, or anything else about EDURYX.' },
    ];

    function getBotReply(text) {
      const t = text.toLowerCase();
      for (const item of KB) { if (item.q.some(k => t.includes(k))) return item.a; }
      return "I'm not sure about that, but our team can help! Please use the <a href='#enroll' style='color:var(--gold);font-weight:600;'>enrollment form</a> or email us directly. We respond within 24 hours. 😊";
    }

    let chatOpen = false;
    function toggleChat() {
      chatOpen = !chatOpen;
      document.getElementById('chatPanel').classList.toggle('open', chatOpen);
      document.getElementById('chatIcon').style.display = chatOpen ? 'none' : 'block';
      document.getElementById('closeIcon').style.display = chatOpen ? 'block' : 'none';
    }

    function addMsg(text, type) {
      const box = document.getElementById('chatMessages');
      const d = document.createElement('div');
      d.className = 'msg msg-' + type;
      d.innerHTML = text;
      box.appendChild(d);
      box.scrollTop = box.scrollHeight;
    }

    function showTyping() {
      const box = document.getElementById('chatMessages');
      const d = document.createElement('div');
      d.className = 'msg msg-bot typing'; d.id = 'typing';
      d.innerHTML = '<span></span><span></span><span></span>';
      box.appendChild(d); box.scrollTop = box.scrollHeight;
    }

    function removeTyping() { const t = document.getElementById('typing'); if (t) t.remove(); }

    function sendMessage() {
      const inp = document.getElementById('chatInput');
      const text = inp.value.trim();
      if (!text) return;
      inp.value = '';
      addMsg(text, 'user');
      document.getElementById('chatQuick').style.display = 'none';
      showTyping();
      setTimeout(() => { removeTyping(); addMsg(getBotReply(text), 'bot'); }, 700 + Math.random() * 500);
    }

    function sendQuick(text) {
      if (!chatOpen) toggleChat();
      addMsg(text, 'user');
      document.getElementById('chatQuick').style.display = 'none';
      showTyping();
      setTimeout(() => { removeTyping(); addMsg(getBotReply(text), 'bot'); }, 700 + Math.random() * 400);
    }
    /* ── Smooth Scroll (Lenis) ────────────────────────────── */
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smoothHorizontal: false,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    })

    function raf(time) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }

    requestAnimationFrame(raf)

    // Ensure anchor links work with Lenis
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (target) {
          lenis.scrollTo(target, { offset: -80 });
        }
      });
    });
