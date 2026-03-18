/* ============================================================
   MADIVAL EDITS v2 — script.js
   Features: grain canvas, scroll-reveal, counters,
             navbar, hamburger, form, toast
   ============================================================ */

'use strict';

/* ════════════════════════════════════════
   1. GRAIN / NOISE CANVAS
   ════════════════════════════════════════ */
(function initGrain() {
  const canvas = document.getElementById('grainCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let frame = 0;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  function drawGrain() {
    const { width, height } = canvas;
    const imageData = ctx.createImageData(width, height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      // Randomise only every other frame for slight flicker
      const val = Math.random() * 255;
      data[i]     = val;
      data[i + 1] = val;
      data[i + 2] = val;
      data[i + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);
  }

  let lastTime = 0;
  function loop(ts) {
    // ~20fps grain update — cheaper and looks grittier
    if (ts - lastTime > 50) {
      drawGrain();
      lastTime = ts;
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();


/* ════════════════════════════════════════
   2. STICKY NAVBAR
   ════════════════════════════════════════ */
(function initNavbar() {
  const header  = document.getElementById('header');
  const burger  = document.getElementById('burger');
  const navMenu = document.getElementById('navMenu');
  const navLinks = document.querySelectorAll('.nav-a');

  // Scroll behaviour
  window.addEventListener('scroll', () => {
    header.classList.toggle('stuck', window.scrollY > 50);
    updateActiveLink();
  }, { passive: true });

  // Hamburger
  burger && burger.addEventListener('click', () => {
    burger.classList.toggle('open');
    navMenu.classList.toggle('open');
  });

  // Close menu on link click
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      burger.classList.remove('open');
      navMenu.classList.remove('open');
    });
  });

  // Highlight active section in nav
  function updateActiveLink() {
    const sections = document.querySelectorAll('section[id]');
    let current = '';
    sections.forEach(sec => {
      if (window.scrollY >= sec.offsetTop - 140) current = sec.id;
    });
    navLinks.forEach(a => {
      a.style.color = a.getAttribute('href') === '#' + current ? 'transparent' : '';
    });
  }
  updateActiveLink();
})();


/* ════════════════════════════════════════
   3. SMOOTH SCROLL POLYFILL
   ════════════════════════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});


/* ════════════════════════════════════════
   4. SCROLL REVEAL (IntersectionObserver)
   ════════════════════════════════════════ */
(function initReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -48px 0px'
  });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();


/* ════════════════════════════════════════
   5. ANIMATED COUNTERS
   ════════════════════════════════════════ */
(function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 1400; // ms
      const start = performance.now();

      function tick(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out quad
        const eased = 1 - (1 - progress) * (1 - progress);
        el.textContent = Math.floor(eased * target);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = target;
      }

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
})();


/* ════════════════════════════════════════
   6. CONTACT FORM + TOAST
   ════════════════════════════════════════ */
(function initForm() {
  const form      = document.getElementById('contactForm');
  const toast     = document.getElementById('toast');
  const submitBtn = document.getElementById('submitBtn');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();

    const name    = form.querySelector('#fname').value.trim();
    const message = form.querySelector('#fmsg').value.trim();

    if (!name || !message) {
      // Shake animation for empty required fields
      shakeElement(form);
      highlightEmpty([
        { el: form.querySelector('#fname'), val: name },
        { el: form.querySelector('#fmsg'),  val: message }
      ]);
      return;
    }

    // Loading state
    const label = submitBtn.querySelector('.btn-label');
    const arrow = submitBtn.querySelector('.btn-arrow');
    submitBtn.disabled = true;
    label.textContent  = 'Sending…';
    arrow.textContent  = '⟳';
    arrow.style.animation = 'spin 0.8s linear infinite';

    // Inject spin keyframe if not yet present
    if (!document.getElementById('spinStyle')) {
      const s = document.createElement('style');
      s.id = 'spinStyle';
      s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
      document.head.appendChild(s);
    }

    setTimeout(() => {
      // Reset
      submitBtn.disabled = false;
      label.textContent  = 'Send Message';
      arrow.textContent  = '→';
      arrow.style.animation = '';
      form.reset();

      // Toast
      showToast('Message sent! We\'ll get back to you soon. 🎬');
    }, 1500);
  });

  function highlightEmpty(fields) {
    fields.forEach(({ el, val }) => {
      if (!val && el) {
        el.style.borderColor = '#f43f5e';
        el.addEventListener('input', () => {
          el.style.borderColor = '';
        }, { once: true });
      }
    });
  }

  function shakeElement(el) {
    el.style.animation = 'none';
    // trigger reflow
    void el.offsetWidth;
    el.style.animation = 'formShake 0.45s ease';
    el.addEventListener('animationend', () => {
      el.style.animation = '';
    }, { once: true });
  }

  function showToast(msg) {
    if (!toast) return;
    toast.querySelector('.toast-text').textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 4500);
  }

  // Inject shake keyframe
  const shakeStyle = document.createElement('style');
  shakeStyle.textContent = `
    @keyframes formShake {
      0%,100% { transform: translateX(0); }
      15%      { transform: translateX(-8px); }
      30%      { transform: translateX(8px); }
      45%      { transform: translateX(-6px); }
      60%      { transform: translateX(6px); }
      75%      { transform: translateX(-3px); }
      90%      { transform: translateX(3px); }
    }
  `;
  document.head.appendChild(shakeStyle);
})();


/* ════════════════════════════════════════
   7. BENTO CARDS — subtle tilt on hover
   ════════════════════════════════════════ */
(function initTilt() {
  document.querySelectorAll('.bento-card, .price-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);

      card.style.transform = `
        translateY(-6px)
        rotateX(${-dy * 4}deg)
        rotateY(${dx * 4}deg)
      `;
      card.style.transition = 'transform 0.1s ease';
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.45s cubic-bezier(0.34,1.56,0.64,1)';
    });
  });
})();


/* ════════════════════════════════════════
   8. PROCESS STEP HOVER — glow connector
   ════════════════════════════════════════ */
(function initProcessHover() {
  document.querySelectorAll('.process-step').forEach((step, i) => {
    step.addEventListener('mouseenter', () => {
      step.querySelector('.ps-node').style.background =
        'linear-gradient(135deg, rgba(0,212,200,0.15), rgba(168,85,247,0.1))';
    });
    step.addEventListener('mouseleave', () => {
      step.querySelector('.ps-node').style.background = '';
    });
  });
})();


/* ════════════════════════════════════════
   9. TICKER PAUSE ON HOVER (already in CSS,
      this adds keyboard-accessible control)
   ════════════════════════════════════════ */
(function initTicker() {
  const track = document.querySelector('.ticker-track');
  if (!track) return;

  // Pause ticker when reduced motion preferred
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    track.style.animation = 'none';
  }
})();


/* ════════════════════════════════════════
   10. PAGE LOAD — remove pre-animation flash
   ════════════════════════════════════════ */
(function initLoad() {
  document.body.style.visibility = 'hidden';
  window.addEventListener('DOMContentLoaded', () => {
    document.body.style.visibility = '';
  });
})();
