/* ════════════════════════════════════════════════════════
   JAI AKASH PORTFOLIO v2 — script.js
   ════════════════════════════════════════════════════════ */

'use strict';

/* ─── HELPERS ────────────────────────────────────────────── */
const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const lerp = (a, b, t) => a + (b - a) * t;

/* ════════════════════════════════════════════════════════
   1. PRELOADER
   ════════════════════════════════════════════════════════ */
(function initPreloader() {
  const loader = $('#preloader');
  const counter = $('#plCount');
  let current = 0;
  const target = 100;
  const duration = 1800; // ms
  const startTime = performance.now();

  function update(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // Ease out quart
    const eased = 1 - Math.pow(1 - progress, 4);
    current = Math.round(eased * target);
    counter.textContent = current;

    if (progress < 1) {
      requestAnimationFrame(update);
    } else {
      counter.textContent = 100;
      setTimeout(() => {
        loader.classList.add('done');
        triggerHeroAnims();
      }, 300);
    }
  }
  requestAnimationFrame(update);
})();

function triggerHeroAnims() {
  $$('.anim-fade-up').forEach(el => el.classList.add('visible'));
}

/* ════════════════════════════════════════════════════════
   2. AURORA BACKGROUND CANVAS
   ════════════════════════════════════════════════════════ */
(function initAurora() {
  const canvas = $('#auroraCanvas');
  const ctx = canvas.getContext('2d');
  let W, H, blobs = [];
  let mouseX = 0.5, mouseY = 0.5;
  let targetMouseX = 0.5, targetMouseY = 0.5;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  class Blob {
    constructor(x, y, color, radius, speed) {
      this.ox = x; this.oy = y;
      this.x = x * window.innerWidth;
      this.y = y * window.innerHeight;
      this.color = color;
      this.radius = radius;
      this.speed = speed;
      this.angle = Math.random() * Math.PI * 2;
      this.drift = Math.random() * 0.4 + 0.1;
    }
    update(mouseX, mouseY) {
      this.angle += this.speed;
      const drift = Math.sin(this.angle * this.drift) * 80;
      const tx = this.ox * W + drift + (mouseX - 0.5) * 60;
      const ty = this.oy * H + Math.cos(this.angle * this.drift) * 50 + (mouseY - 0.5) * 40;
      this.x = lerp(this.x, tx, 0.012);
      this.y = lerp(this.y, ty, 0.012);
    }
    draw(ctx) {
      const isDark = document.documentElement.getAttribute('data-theme') !== 'light';
      const alpha = isDark ? 0.18 : 0.12;
      const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.radius);
      grad.addColorStop(0, this.color.replace('1)', `${alpha})`));
      grad.addColorStop(0.6, this.color.replace('1)', `${alpha * 0.4})`));
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }

  function makeBlobs() {
    blobs = [
      new Blob(0.15, 0.2,  'rgba(123, 97, 255, 1)',  600, 0.0008),
      new Blob(0.75, 0.15, 'rgba(232, 255, 90, 1)',   500, 0.0011),
      new Blob(0.85, 0.7,  'rgba(255, 107, 107, 1)',  550, 0.0009),
      new Blob(0.1,  0.8,  'rgba(0, 212, 170, 1)',    480, 0.0012),
      new Blob(0.5,  0.5,  'rgba(123, 97, 255, 1)',   400, 0.0006),
    ];
  }
  makeBlobs();

  document.addEventListener('mousemove', e => {
    targetMouseX = e.clientX / window.innerWidth;
    targetMouseY = e.clientY / window.innerHeight;
  }, { passive: true });

  function animate() {
    mouseX = lerp(mouseX, targetMouseX, 0.05);
    mouseY = lerp(mouseY, targetMouseY, 0.05);
    ctx.clearRect(0, 0, W, H);
    blobs.forEach(b => { b.update(mouseX, mouseY); b.draw(ctx); });
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ════════════════════════════════════════════════════════
   3. CUSTOM CURSOR
   ════════════════════════════════════════════════════════ */
(function initCursor() {
  const cursor = $('#cCursor');
  const label  = $('#cursorLabel');
  if (!cursor) return;

  let cx = -100, cy = -100, tx = -100, ty = -100;

  document.addEventListener('mousemove', e => {
    tx = e.clientX; ty = e.clientY;
  }, { passive: true });

  function animCursor() {
    cx = lerp(cx, tx, 0.18);
    cy = lerp(cy, ty, 0.18);
    cursor.style.left = cx + 'px';
    cursor.style.top  = cy + 'px';
    requestAnimationFrame(animCursor);
  }
  animCursor();

  // Cursor label on data-cursor elements
  $$('[data-cursor]').forEach(el => {
    el.addEventListener('mouseenter', () => {
      label.textContent = el.getAttribute('data-cursor');
      cursor.classList.add('has-label');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('has-label');
    });
  });

  document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; });
})();

/* ════════════════════════════════════════════════════════
   4. THEME TOGGLE
   ════════════════════════════════════════════════════════ */
(function initTheme() {
  const html = document.documentElement;
  const btn  = $('#themeSwitcher');
  const saved = localStorage.getItem('ja2-theme') || 'dark';
  html.setAttribute('data-theme', saved);

  btn.addEventListener('click', toggle);
  btn.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') toggle(); });

  function toggle() {
    const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    localStorage.setItem('ja2-theme', next);
    btn.style.transform = 'scale(0.88)';
    setTimeout(() => btn.style.transform = '', 180);
  }
})();

/* ════════════════════════════════════════════════════════
   5. NAVBAR — scroll behaviour + active link + mobile
   ════════════════════════════════════════════════════════ */
(function initNav() {
  const header  = $('#header');
  const burger  = $('#burger');
  const menu    = $('#navMenu');
  const links   = $$('.nav__link');
  const sections = $$('section[id]');

  // Scroll class + active link
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 50);
    let current = '';
    sections.forEach(s => {
      if (window.scrollY >= s.offsetTop - 140) current = s.id;
    });
    links.forEach(a => a.classList.toggle('active', a.getAttribute('data-nav') === current));
  }, { passive: true });

  // Mobile menu
  burger.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    burger.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Close on link click
  links.forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('open');
    burger.classList.remove('open');
    document.body.style.overflow = '';
  }));
})();

/* ════════════════════════════════════════════════════════
   6. SCROLL REVEAL (IntersectionObserver)
   ════════════════════════════════════════════════════════ */
(function initReveal() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1, rootMargin: '0px 0px -60px 0px' });

  $$('.reveal-up, .reveal-left, .reveal-right').forEach(el => obs.observe(el));
})();

/* ════════════════════════════════════════════════════════
   7. COUNTER ANIMATION
   ════════════════════════════════════════════════════════ */
(function initCounters() {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el  = e.target;
      const end = parseInt(el.getAttribute('data-count'));
      if (isNaN(end)) return;
      obs.unobserve(el);

      const dur = 1200;
      const start = performance.now();
      function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const val = Math.round(easeOutCubic(p) * end);
        el.textContent = val;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = end;
      }
      requestAnimationFrame(step);
    });
  }, { threshold: 0.6 });

  $$('[data-count]').forEach(el => obs.observe(el));
})();

function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }

/* ════════════════════════════════════════════════════════
   8. SKILL BARS — tab system + animate on reveal
   ════════════════════════════════════════════════════════ */
(function initSkills() {
  // Tab switching
  const tabs   = $$('.stab');
  const panels = $$('.spanel');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      const panel = $(`#tab-${tab.getAttribute('data-tab')}`);
      if (panel) { panel.classList.add('active'); animateBarsIn(panel); }
    });
  });

  // Animate bars when section is visible
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animateBarsIn(e.target); obs.unobserve(e.target); }
    });
  }, { threshold: 0.25 });

  const skillsSection = $('#skills');
  if (skillsSection) obs.observe(skillsSection);

  function animateBarsIn(ctx) {
    $$('.si-fill', ctx).forEach(fill => {
      const w = fill.getAttribute('data-w');
      setTimeout(() => { fill.style.width = w + '%'; }, 100);
    });
  }
})();

/* ════════════════════════════════════════════════════════
   9. TYPEWRITER for hero sub-text
   ════════════════════════════════════════════════════════ */
(function initTypewriter() {
  const el = $('#heroSub');
  if (!el) return;

  const words = [
    'IT Developer & Designer',
    'Full Stack Engineer',
    'UI/UX Enthusiast',
    'Problem Solver',
    'Open Source Contributor',
  ];

  let wi = 0, ci = 0, deleting = false;

  function tick() {
    const word = words[wi % words.length];
    if (!deleting) {
      el.textContent = word.slice(0, ++ci);
      if (ci > word.length) { deleting = true; setTimeout(tick, 2200); return; }
    } else {
      el.textContent = word.slice(0, --ci);
      if (ci === 0) { deleting = false; wi++; setTimeout(tick, 350); return; }
    }
    setTimeout(tick, deleting ? 38 : 72);
  }

  // Start after preloader
  setTimeout(tick, 2200);
})();

/* ════════════════════════════════════════════════════════
   10. MAGNETIC HOVER on buttons
   ════════════════════════════════════════════════════════ */
(function initMagnetic() {
  $$('.btn--glow, .btn--ghost, .soc-btn').forEach(el => {
    el.addEventListener('mousemove', e => {
      const r  = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width  / 2);
      const dy = e.clientY - (r.top  + r.height / 2);
      el.style.transform = `translate(${dx * 0.25}px, ${dy * 0.25}px)`;
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = '';
      el.style.transition = 'transform 0.5s cubic-bezier(0.22,1,0.36,1)';
      setTimeout(() => { el.style.transition = ''; }, 500);
    });
  });
})();

/* ════════════════════════════════════════════════════════
   11. PROJECT CARD SPOTLIGHT (mouse-tracked gradient)
   ════════════════════════════════════════════════════════ */
(function initCardSpotlight() {
  $$('.proj-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r  = card.getBoundingClientRect();
      const x  = ((e.clientX - r.left) / r.width)  * 100;
      const y  = ((e.clientY - r.top)  / r.height) * 100;
      card.style.setProperty('--mx', `${x}%`);
      card.style.setProperty('--my', `${y}%`);
      card.style.backgroundImage = `radial-gradient(circle at ${x}% ${y}%, rgba(var(--accent-rgb), 0.06) 0%, transparent 60%), var(--bg-card)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.backgroundImage = '';
    });
  });
})();

/* ════════════════════════════════════════════════════════
   12. CONTACT FORM
   ════════════════════════════════════════════════════════ */
(function initContactForm() {
  const form    = $('#contactForm');
  const btn     = $('#cfSubmit');
  const btnText = $('#cfBtnText');
  const btnIcon = $('#cfBtnIcon');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    btnText.textContent = 'Sending…';
    btn.disabled = true;
    btn.style.opacity = '0.7';

    setTimeout(() => {
      btnText.textContent = 'Message Sent ✓';
      btn.style.background = '#4ade80';
      btn.style.borderColor = '#4ade80';
      btn.style.color = '#07090f';
      btn.style.opacity = '1';
      btnIcon.style.display = 'none';
      form.reset();

      setTimeout(() => {
        btnText.textContent = 'Send Message';
        btn.style.background = '';
        btn.style.borderColor = '';
        btn.style.color = '';
        btnIcon.style.display = '';
        btn.disabled = false;
      }, 3500);
    }, 1600);
  });
})();

/* ════════════════════════════════════════════════════════
   13. SMOOTH SCROLL
   ════════════════════════════════════════════════════════ */
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
  });
});

/* ════════════════════════════════════════════════════════
   14. PARALLAX SCROLL on hero headline
   ════════════════════════════════════════════════════════ */
(function initParallax() {
  const headline = $('.hero__headline');
  if (!headline) return;
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    headline.style.transform = `translateY(${y * 0.22}px)`;
    headline.style.opacity   = Math.max(0, 1 - y / 420);
  }, { passive: true });
})();

/* ════════════════════════════════════════════════════════
   15. TIMELINE LINE DRAW on scroll
   ════════════════════════════════════════════════════════ */
(function initTimeline() {
  const line = $('.tl-line');
  if (!line) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        line.style.transition = 'transform 1.6s cubic-bezier(0.22, 1, 0.36, 1)';
        line.style.transformOrigin = 'top';
        line.style.transform = 'scaleY(1)';
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  // Initial state
  line.style.transform = 'scaleY(0)';
  line.style.transformOrigin = 'top';
  obs.observe(line.closest('.tl-track') || line);
})();
