/* ==========================================================================
   GRACE AGENCY — Core Interactions, Hero Video Engine, Stopwatch & Hand Guide
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Scroll Progress Bar & Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress-bar');

  function updateScrollEffects() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 24);
    }
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
    }
  }
  window.addEventListener('scroll', updateScrollEffects, { passive: true });
  updateScrollEffects();

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  const menuBtn = document.querySelector('[data-menu-open]');
  const closeBtn = document.querySelector('[data-menu-close]');
  const drawer = document.querySelector('.mobile-drawer');

  if (menuBtn && drawer) {
    menuBtn.addEventListener('click', () => {
      drawer.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  }
  if (closeBtn && drawer) {
    closeBtn.addEventListener('click', () => {
      drawer.classList.remove('open');
      document.body.style.overflow = '';
    });
  }
  if (drawer) {
    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        drawer.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Header Directional Hand Pointer (Glides to Hovered/Active Nav Links)
     ------------------------------------------------------------------------ */
  const navWrap = document.querySelector('.nav-wrap');
  const navHand = document.querySelector('.nav-hand-pointer');
  const navHandLabel = document.querySelector('.nav-hand-label');
  const navLinks = document.querySelectorAll('.nav-wrap .nav-link');

  function moveHandToLink(link, labelText) {
    if (!navWrap || !navHand || !link) return;
    const wrapRect = navWrap.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const centerOffset = linkRect.left - wrapRect.left + linkRect.width / 2 - 14;
    navHand.style.setProperty('--hand-x', `${Math.max(0, centerOffset)}px`);
    if (navHandLabel) {
      navHandLabel.textContent = labelText || link.dataset.handHint || 'GO';
    }
    navHand.classList.add('visible');
  }

  if (navWrap && navHand && navLinks.length) {
    const activeLink = document.querySelector('.nav-wrap .nav-link.active');
    if (activeLink) {
      setTimeout(() => moveHandToLink(activeLink, 'YOU ARE HERE'), 350);
    }

    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => {
        moveHandToLink(link, link.dataset.handHint || 'OPEN PAGE');
      });
      link.addEventListener('focus', () => {
        moveHandToLink(link, link.dataset.handHint || 'OPEN PAGE');
      });
    });

    navWrap.addEventListener('mouseleave', () => {
      if (activeLink) {
        moveHandToLink(activeLink, 'YOU ARE HERE');
      } else {
        navHand.classList.remove('visible');
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Floating Wayfinder Hand Widget (Directs Next Page / Action on Scroll)
     ------------------------------------------------------------------------ */
  const wayfinder = document.querySelector('.wayfinder-hand-widget');
  if (wayfinder) {
    const destEl = wayfinder.querySelector('.wayfinder-dest');
    const kickerEl = wayfinder.querySelector('.wayfinder-kicker');
    const handSvg = wayfinder.querySelector('.wayfinder-hand-icon svg');
    const nextHref = wayfinder.dataset.nextHref || 'contact.html';
    const nextLabel = wayfinder.dataset.nextLabel || 'Build $100+ Quote';

    function updateWayfinder() {
      const scrollY = window.scrollY || 0;
      const nearBottom = scrollY + window.innerHeight >= document.documentElement.scrollHeight - 360;
      if (nearBottom) {
        if (kickerEl) kickerEl.textContent = 'NEXT DESTINATION';
        if (destEl) destEl.textContent = nextLabel;
        if (handSvg) handSvg.style.transform = 'rotate(0deg)';
      } else if (scrollY < 180) {
        if (kickerEl) kickerEl.textContent = 'GUIDE HAND';
        if (destEl) destEl.textContent = 'Scroll or Jump to ' + nextLabel;
        if (handSvg) handSvg.style.transform = 'rotate(90deg)';
      } else {
        if (kickerEl) kickerEl.textContent = 'DIRECT ROUTE';
        if (destEl) destEl.textContent = nextLabel;
        if (handSvg) handSvg.style.transform = 'rotate(-15deg)';
      }
    }

    window.addEventListener('scroll', updateWayfinder, { passive: true });
    updateWayfinder();

    wayfinder.addEventListener('click', () => {
      const scrollY = window.scrollY || 0;
      if (scrollY < 180 && document.querySelector('#after-hero')) {
        document.querySelector('#after-hero').scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = nextHref;
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Hero Video Background Engine (60fps Canvas -> Live <video> Stream)
     ------------------------------------------------------------------------ */
  const heroCanvas = document.getElementById('hero-motion-canvas');
  const heroVideo = document.getElementById('hero-video');
  const videoToggleBtn = document.getElementById('hero-video-toggle');

  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let animId = null;
    let isPaused = false;
    let t = 0;

    const particles = Array.from({ length: 68 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 2.1,
      vx: (Math.random() - 0.5) * 0.00045,
      vy: (Math.random() - 0.5) * 0.00045,
      hue: i % 4 === 0 ? 'rgba(217, 119, 54,' : 'rgba(229, 184, 75,',
    }));

    function resizeCanvas() {
      const parent = heroCanvas.parentElement;
      if (!parent) return;
      width = heroCanvas.width = Math.max(640, parent.clientWidth);
      height = heroCanvas.height = Math.max(480, parent.clientHeight);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Pipe live canvas stream directly into the <video> element for real HTML5 video playback
    if (heroVideo && typeof heroCanvas.captureStream === 'function') {
      try {
        const stream = heroCanvas.captureStream(30);
        heroVideo.srcObject = stream;
        const playPromise = heroVideo.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } catch (_) {
        // Canvas remains visible underneath automatically
      }
    }

    function renderFrame() {
      if (!isPaused) {
        t += 0.012;
        ctx.fillStyle = '#050507';
        ctx.fillRect(0, 0, width, height);

        // Sweeping Molten Gold & Copper Ribbon Waves
        for (let w = 0; w < 4; w++) {
          ctx.beginPath();
          const baseY = height * (0.28 + w * 0.16);
          const amp = 34 + w * 14;
          for (let x = 0; x <= width; x += 24) {
            const y =
              baseY +
              Math.sin(x * 0.0032 + t * (1 + w * 0.18) + w) * amp +
              Math.cos(x * 0.0018 - t * 0.7) * (amp * 0.45);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = w % 2 === 0 ? 'rgba(229, 184, 75, 0.22)' : 'rgba(217, 119, 54, 0.16)';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        // Architectural Orbital Arcs
        const cx = width * 0.72;
        const cy = height * 0.48;
        for (let ring = 1; ring <= 3; ring++) {
          ctx.beginPath();
          ctx.arc(cx, cy, ring * 115, t * (0.4 * ring), t * (0.4 * ring) + Math.PI * 1.15);
          ctx.strokeStyle = `rgba(229, 184, 75, ${0.14 / ring + 0.05})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        // Connected Gold Constellation Nodes
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          const px = p.x * width;
          const py = p.y * height;

          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = p.hue + '0.68)';
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = px - q.x * width;
            const dy = py - q.y * height;
            const dist = Math.hypot(dx, dy);
            if (dist < 130) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(q.x * width, q.y * height);
              ctx.strokeStyle = `rgba(229, 184, 75, ${(1 - dist / 130) * 0.16})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      }
      animId = requestAnimationFrame(renderFrame);
    }

    renderFrame();

    if (videoToggleBtn) {
      videoToggleBtn.addEventListener('click', () => {
        isPaused = !isPaused;
        videoToggleBtn.textContent = isPaused ? 'PLAY VIDEO' : 'PAUSE VIDEO';
        if (heroVideo) {
          if (isPaused) heroVideo.pause();
          else heroVideo.play().catch(() => {});
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. Live Stopwatch / Chronometer Counter (Starts automatically, supports Pause/Reset/Lap)
     ------------------------------------------------------------------------ */
  const swRoot = document.querySelector('[data-stopwatch]');
  if (swRoot) {
    const mainDigits = swRoot.querySelector('[data-sw-main]');
    const msDigits = swRoot.querySelector('[data-sw-ms]');
    const toggleBtn = swRoot.querySelector('[data-sw-toggle]');
    const resetBtn = swRoot.querySelector('[data-sw-reset]');
    const lapBtn = swRoot.querySelector('[data-sw-lap]');
    const lapOutput = swRoot.querySelector('[data-sw-lap-list]');

    let running = true;
    let elapsedMs = 0;
    let lastTimestamp = performance.now();
    let lapCount = 0;

    function formatStopwatch(msTotal) {
      const totalSeconds = Math.floor(msTotal / 1000);
      const hrs = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
      const mins = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
      const secs = String(totalSeconds % 60).padStart(2, '0');
      const centis = String(Math.floor((msTotal % 1000) / 10)).padStart(2, '0');
      return { main: `${hrs}:${mins}:${secs}`, centis };
    }

    function tickStopwatch(now) {
      if (running) {
        elapsedMs += now - lastTimestamp;
      }
      lastTimestamp = now;
      const formatted = formatStopwatch(elapsedMs);
      if (mainDigits) mainDigits.textContent = formatted.main;
      if (msDigits) msDigits.textContent = '.' + formatted.centis;
      requestAnimationFrame(tickStopwatch);
    }
    requestAnimationFrame(tickStopwatch);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        running = !running;
        lastTimestamp = performance.now();
        toggleBtn.textContent = running ? 'PAUSE' : 'START';
        toggleBtn.classList.toggle('active', running);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        elapsedMs = 0;
        lapCount = 0;
        if (lapOutput) lapOutput.textContent = 'Ready — click LAP to mark milestone';
      });
    }

    if (lapBtn) {
      lapBtn.addEventListener('click', () => {
        lapCount += 1;
        const formatted = formatStopwatch(elapsedMs);
        if (lapOutput) {
          lapOutput.textContent = `LAP 0${lapCount} • ${formatted.main}.${formatted.centis}`;
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal & Metric Count-Up Animations
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const countEls = document.querySelectorAll('[data-count-to]');

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => revealObs.observe(el));

    const countObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.countTo || '0', 10);
          const prefix = el.dataset.prefix || '';
          const suffix = el.dataset.suffix || '';
          const duration = 1200;
          const start = performance.now();

          function stepCount(now) {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.round(target * eased);
            el.textContent = `${prefix}${current}${suffix}`;
            if (progress < 1) requestAnimationFrame(stepCount);
          }
          requestAnimationFrame(stepCount);
          countObs.unobserve(el);
        });
      },
      { threshold: 0.3 }
    );
    countEls.forEach((el) => countObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
  }

  /* ------------------------------------------------------------------------
     8. Services Page Platform Filter Tabs (if present)
     ------------------------------------------------------------------------ */
  const filterBtns = document.querySelectorAll('[data-service-filter]');
  const filterCards = document.querySelectorAll('[data-service-category]');

  if (filterBtns.length && filterCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.serviceFilter;
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        filterCards.forEach((card) => {
          const match = target === 'all' || card.dataset.serviceCategory === target;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }
})();
