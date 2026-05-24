/* ─────────────────────────────────────────────────────
   IDEAL BRANDY — script.js
   Interactions: Loader, Cursor, Nav, Reveal, Counter,
   Booking Form, Parallax, Mobile Menu
   ───────────────────────────────────────────────────── */

'use strict';

/* ── UTILITIES ── */
const qs  = (sel, ctx = document) => ctx.querySelector(sel);
const qsa = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ══════════════════════════════════
   1. PAGE LOADER
══════════════════════════════════ */
(function initLoader() {
  const loader = qs('#loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      document.body.style.overflow = '';
      // Trigger hero reveals after load
      triggerHeroReveal();
    }, 2400);
  });

  // Prevent scroll during load
  document.body.style.overflow = 'hidden';
})();

/* ══════════════════════════════════
   2. CUSTOM CURSOR
══════════════════════════════════ */
(function initCursor() {
  const cursor   = qs('#cursor');
  const follower = qs('#cursorFollower');
  if (!cursor || !follower) return;

  let mx = 0, my = 0;
  let fx = 0, fy = 0;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Smooth follower with rAF
  function animateFollower() {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    follower.style.left = fx + 'px';
    follower.style.top  = fy + 'px';
    requestAnimationFrame(animateFollower);
  }
  animateFollower();

  // Hover effects on interactive elements
  const hoverEls = qsa('a, button, .menu-card, .gallery-item, .social-card, input, textarea, select');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('hovered');
      follower.classList.add('hovered');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('hovered');
      follower.classList.remove('hovered');
    });
  });

  // Hide on touch devices
  document.addEventListener('touchstart', () => {
    cursor.style.display   = 'none';
    follower.style.display = 'none';
  }, { once: true });
})();

/* ══════════════════════════════════
   3. NAV SCROLL EFFECT
══════════════════════════════════ */
(function initNav() {
  const nav = qs('#nav');
  if (!nav) return;

  const onScroll = () => {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // initial check
})();

/* ══════════════════════════════════
   4. MOBILE HAMBURGER MENU
══════════════════════════════════ */
(function initMobileMenu() {
  const hamburger = qs('#hamburger');
  const navLinks  = qs('#navLinks');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const isOpen = navLinks.classList.toggle('mobile-open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', isOpen);
  });

  // Close on link click
  qsa('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('mobile-open');
      hamburger.classList.remove('active');
    });
  });
})();

/* ══════════════════════════════════
   5. SCROLL REVEAL (Intersection Observer)
══════════════════════════════════ */
function initReveal() {
  const els = qsa('[data-reveal]');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  els.forEach(el => observer.observe(el));
}

function triggerHeroReveal() {
  // Stagger hero elements
  const heroEls = qsa('#hero [data-reveal]');
  heroEls.forEach((el, i) => {
    setTimeout(() => {
      el.classList.add('revealed');
    }, i * 150 + 100);
  });
  initReveal();
}

/* ══════════════════════════════════
   6. ANIMATED STAT COUNTERS
══════════════════════════════════ */
(function initCounters() {
  const counters = qsa('[data-count]');
  if (!counters.length) return;

  let fired = false;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !fired) {
        fired = true;
        counters.forEach(el => animateCount(el));
        observer.disconnect();
      }
    });
  }, { threshold: 0.4 });

  const section = qs('.about-stats');
  if (section) observer.observe(section);

  function animateCount(el) {
    const target   = +el.dataset.count;
    const duration = 1800;
    const start    = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      // Ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.floor(ease * target).toLocaleString();
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString();
    }
    requestAnimationFrame(step);
  }
})();

/* ══════════════════════════════════
   7. BOOKING FORM
══════════════════════════════════ */
(function initBookingForm() {
  const form    = qs('#bookingForm');
  const success = qs('#formSuccess');
  const btn     = qs('#submitBtn');
  if (!form) return;

  // Set min date to today
  const dateInput = qs('#date');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (!validateForm(form)) return;

    // Button loading state
    btn.disabled = true;
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<span class="btn-text">Sending…</span><span class="btn-icon" style="animation: spin 1s linear infinite">◌</span>';

    // Simulate async (replace with real API/EmailJS/etc.)
    await new Promise(r => setTimeout(r, 1800));

    // Build WhatsApp message from form
    const data    = new FormData(form);
    const name    = data.get('fname');
    const phone   = data.get('phone');
    const date    = data.get('date');
    const time    = data.get('time');
    const guests  = data.get('guests');
    const occ     = data.get('occasion') || 'Not specified';
    const notes   = data.get('notes')    || 'None';

    const msg = encodeURIComponent(
      `🥃 *Reservation Request – Ideal Brandy*\n\n` +
      `👤 Name: ${name}\n` +
      `📞 Phone: ${phone}\n` +
      `📅 Date: ${date}\n` +
      `🕐 Time: ${time}\n` +
      `👥 Guests: ${guests}\n` +
      `🎉 Occasion: ${occ}\n` +
      `📝 Notes: ${notes}\n\n` +
      `Please confirm my reservation. Thank you!`
    );

    const waURL = `https://wa.me/256742955780?text=${msg}`;

    // Show success
    btn.innerHTML = originalHTML;
    btn.disabled  = false;

    if (success) {
      success.classList.add('show');
      // Auto-open WhatsApp after short delay
      setTimeout(() => window.open(waURL, '_blank'), 800);
    }

    form.reset();

    // Remove success after 8s
    setTimeout(() => success?.classList.remove('show'), 8000);
  });

  function validateForm(f) {
    let valid = true;
    const required = qsa('[required]', f);
    required.forEach(input => {
      const group = input.closest('.form-group');
      if (!input.value.trim()) {
        valid = false;
        shakeField(group);
        highlightError(input);
      } else {
        clearError(input);
      }
    });
    return valid;
  }

  function shakeField(el) {
    if (!el) return;
    el.style.animation = 'none';
    el.offsetHeight; // reflow
    el.style.animation = 'shake 0.4s ease';
    el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });
  }

  function highlightError(input) {
    input.style.borderColor = '#e05252';
    input.addEventListener('input', () => clearError(input), { once: true });
  }

  function clearError(input) {
    input.style.borderColor = '';
  }
})();

/* ── Inject shake keyframes ── */
(function injectShakeCSS() {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20% { transform: translateX(-6px); }
      40% { transform: translateX(6px); }
      60% { transform: translateX(-4px); }
      80% { transform: translateX(4px); }
    }
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(style);
})();

/* ══════════════════════════════════
   8. SMOOTH SCROLL FOR NAV LINKS
══════════════════════════════════ */
(function initSmoothScroll() {
  qsa('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const target = qs(anchor.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top    = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ══════════════════════════════════
   9. PARALLAX HERO ORBS
══════════════════════════════════ */
(function initParallax() {
  const orbs = qsa('.hero-orb');
  if (!orbs.length) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        orbs[0] && (orbs[0].style.transform = `translate(${y * 0.03}px, ${-y * 0.05}px)`);
        orbs[1] && (orbs[1].style.transform = `translate(${-y * 0.02}px, ${y * 0.04}px)`);
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

/* ══════════════════════════════════
   10. MENU CARD TILT EFFECT
══════════════════════════════════ */
(function initCardTilt() {
  const cards = qsa('.menu-card, .social-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect   = card.getBoundingClientRect();
      const cx     = rect.left + rect.width / 2;
      const cy     = rect.top + rect.height / 2;
      const dx     = (e.clientX - cx) / (rect.width / 2);
      const dy     = (e.clientY - cy) / (rect.height / 2);
      card.style.transform = `translateY(-6px) perspective(600px) rotateY(${dx * 4}deg) rotateX(${-dy * 4}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';
    });

    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.1s, border-color 0.35s, box-shadow 0.35s';
    });
  });
})();

/* ══════════════════════════════════
   11. GALLERY HOVER RIPPLE
══════════════════════════════════ */
(function initGalleryRipple() {
  const items = qsa('.gallery-item');
  items.forEach(item => {
    item.addEventListener('click', (e) => {
      const ripple = document.createElement('div');
      const rect   = item.getBoundingClientRect();
      const size   = Math.max(rect.width, rect.height) * 2;
      ripple.style.cssText = `
        position:absolute; width:${size}px; height:${size}px;
        border-radius:50%; background:rgba(201,168,92,0.15);
        top:${e.clientY - rect.top - size/2}px;
        left:${e.clientX - rect.left - size/2}px;
        transform:scale(0); animation:rippleAnim 0.7s ease-out forwards;
        pointer-events:none; z-index:5;
      `;
      item.appendChild(ripple);
      setTimeout(() => ripple.remove(), 700);
    });
  });

  // Inject ripple keyframe
  const s = document.createElement('style');
  s.textContent = `@keyframes rippleAnim { to { transform: scale(1); opacity: 0; } }`;
  document.head.appendChild(s);
})();

/* ══════════════════════════════════
   12. FOOTER YEAR
══════════════════════════════════ */
(function setYear() {
  const el = qs('#year');
  if (el) el.textContent = new Date().getFullYear();
})();

/* ══════════════════════════════════
   13. WHATSAPP FLOAT ENTRANCE
══════════════════════════════════ */
(function initWaFloat() {
  const wa = qs('#waFloat');
  if (!wa) return;

  // Delay appearance
  wa.style.opacity = '0';
  wa.style.transform = 'scale(0) translateY(20px)';
  wa.style.transition = 'opacity 0.5s, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)';

  setTimeout(() => {
    wa.style.opacity   = '1';
    wa.style.transform = 'scale(1) translateY(0)';
  }, 3200);
})();

/* ══════════════════════════════════
   14. ACTIVE NAV LINK on SCROLL
══════════════════════════════════ */
(function initActiveNav() {
  const sections = qsa('section[id]');
  const links    = qsa('.nav-link');
  if (!sections.length || !links.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(l => {
          l.style.color = l.getAttribute('href') === `#${id}` ? 'var(--gold)' : '';
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ══════════════════════════════════
   15. INPUT LABEL FLOAT ANIMATION
══════════════════════════════════ */
(function initInputEffects() {
  qsa('.form-group input, .form-group textarea, .form-group select').forEach(input => {
    input.addEventListener('focus', () => {
      const label = input.previousElementSibling;
      if (label?.tagName === 'LABEL') {
        label.style.color = 'var(--gold-lt)';
      }
    });
    input.addEventListener('blur', () => {
      const label = input.previousElementSibling;
      if (label?.tagName === 'LABEL') {
        label.style.color = '';
      }
    });
  });
})();

/* ══════════════════════════════════
   INIT
══════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  // Reveal runs after loader fires triggerHeroReveal
  // Counters, tilt, ripple, nav, form all self-init above
  console.log('%c🥃 Ideal Brandy Website Loaded', 'color: #c9a85c; font-size: 14px; font-weight: bold;');
});

/* ══════════════════════════════════
   MEDIA GALLERY FILTER TABS
══════════════════════════════════ */
(function initMediaFilter() {
  const tabs  = qsa('.media-tab');
  const items = qsa('.media-item');
  if (!tabs.length || !items.length) return;

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Active tab
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.dataset.filter;

      items.forEach(item => {
        const cat = item.dataset.category;
        if (filter === 'all' || cat === filter) {
          item.classList.remove('hidden');
          item.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          item.classList.add('hidden');
        }
      });
    });
  });
})();
