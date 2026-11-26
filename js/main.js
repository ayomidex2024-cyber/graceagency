/* ==========================================================================
   GRACE AGENCY — Video Engine (Blue/Black), Counters, Stopwatch & Hand Guide
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Scroll Progress Bar & Header Scroll State */
  const header = document.querySelector('.site-header');
  const progressBar = document.querySelector('.scroll-progress-bar');

  function updateScroll() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('scrolled', scrollY > 20);
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      progressBar.style.width = pct.toFixed(2) + '%';
    }
  }
  window.addEventListener('scroll', updateScroll, { passive: true });
  updateScroll();

  /* 2. Mobile Navigation Drawer */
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
    drawer.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', () => {
        drawer.classList.remove('open');
        document.body.style.overflow = '';
      })
    );
  }

  /* 3. Header Pointing Hand Indicator */
  const navWrap = document.querySelector('.nav-wrap');
  const navHand = document.querySelector('.nav-hand-pointer');
  const navHandLabel = document.querySelector('.nav-hand-label');
  const navLinks = document.querySelectorAll('.nav-wrap .nav-link');

  function moveHandToLink(link, labelText) {
    if (!navWrap || !navHand || !link) return;
    const wrapRect = navWrap.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    const centerOffset = linkRect.left - wrapRect.left + linkRect.width / 2 - 12;
    navHand.style.setProperty('--hand-x', `${Math.max(0, centerOffset)}px`);
    if (navHandLabel) navHandLabel.textContent = labelText || link.dataset.handHint || 'OPEN';
    navHand.classList.add('visible');
  }

  if (navWrap && navHand && navLinks.length) {
    const activeLink = document.querySelector('.nav-wrap .nav-link.active');
    if (activeLink) setTimeout(() => moveHandToLink(activeLink, 'ACTIVE'), 300);

    navLinks.forEach((link) => {
      link.addEventListener('mouseenter', () => moveHandToLink(link, link.dataset.handHint || 'GO'));
      link.addEventListener('focus', () => moveHandToLink(link, link.dataset.handHint || 'GO'));
    });

    navWrap.addEventListener('mouseleave', () => {
      if (activeLink) moveHandToLink(activeLink, 'ACTIVE');
      else navHand.classList.remove('visible');
    });
  }

  /* 4. Floating Wayfinder Hand Widget */
  const wayfinder = document.querySelector('.wayfinder-hand-widget');
  if (wayfinder) {
    const nextHref = wayfinder.dataset.nextHref || '#calculator-section';
    wayfinder.addEventListener('click', () => {
      if (nextHref.startsWith('#')) {
        const el = document.querySelector(nextHref);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.location.href = nextHref;
      }
    });
  }

  /* 5. Hero Showreel Video Engine (Black + Electric Blue Kinetic Canvas -> <video>) */
  const heroCanvas = document.getElementById('hero-motion-canvas');
  const heroVideo = document.getElementById('hero-video');
  const videoToggleBtn = document.getElementById('hero-video-toggle');

  if (heroCanvas) {
    const ctx = heroCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let isPaused = false;
    let t = 0;

    const nodes = Array.from({ length: 48 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 1.8,
      vx: (Math.random() - 0.5) * 0.0005,
      vy: (Math.random() - 0.5) * 0.0005,
    }));

    function resizeCanvas() {
      const parent = heroCanvas.parentElement;
      if (!parent) return;
      width = heroCanvas.width = Math.max(480, parent.clientWidth);
      height = heroCanvas.height = Math.max(280, parent.clientHeight);
    }
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    if (heroVideo && typeof heroCanvas.captureStream === 'function') {
      try {
        heroVideo.srcObject = heroCanvas.captureStream(30);
        heroVideo.play().catch(() => {});
      } catch (_) {}
    }

    function drawVideoFrame() {
      if (!isPaused) {
        t += 0.015;
        ctx.fillStyle = '#040508';
        ctx.fillRect(0, 0, width, height);

        // Sweeping Electric Blue Energy Waves
        for (let w = 0; w < 3; w++) {
          ctx.beginPath();
          const baseY = height * (0.34 + w * 0.18);
          for (let x = 0; x <= width; x += 20) {
            const y = baseY + Math.sin(x * 0.005 + t * (1 + w * 0.25) + w) * (22 + w * 8);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = w === 1 ? 'rgba(96, 165, 250, 0.26)' : 'rgba(59, 130, 246, 0.16)';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Connected Blue Constellation Mesh
        for (let i = 0; i < nodes.length; i++) {
          const p = nodes[i];
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
          const px = p.x * width;
          const py = p.y * height;
          ctx.beginPath();
          ctx.arc(px, py, p.r, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(96, 165, 250, 0.72)';
          ctx.fill();

          for (let j = i + 1; j < nodes.length; j++) {
            const q = nodes[j];
            const dist = Math.hypot(px - q.x * width, py - q.y * height);
            if (dist < 110) {
              ctx.beginPath();
              ctx.moveTo(px, py);
              ctx.lineTo(q.x * width, q.y * height);
              ctx.strokeStyle = `rgba(59, 130, 246, ${(1 - dist / 110) * 0.18})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(drawVideoFrame);
    }
    drawVideoFrame();

    if (videoToggleBtn) {
      videoToggleBtn.addEventListener('click', () => {
        isPaused = !isPaused;
        videoToggleBtn.textContent = isPaused ? 'PLAY' : 'PAUSE';
        if (heroVideo) {
          if (isPaused) heroVideo.pause();
          else heroVideo.play().catch(() => {});
        }
      });
    }
  }

  /* 6. Live Stopwatch Chronometer (Supports multiple counters/elements) */
  document.querySelectorAll('[data-stopwatch]').forEach((swRoot) => {
    const mainDigits = swRoot.querySelector('[data-sw-main]');
    const msDigits = swRoot.querySelector('[data-sw-ms]');
    const toggleBtn = swRoot.querySelector('[data-sw-toggle]');
    const resetBtn = swRoot.querySelector('[data-sw-reset]');
    const lapBtn = swRoot.querySelector('[data-sw-lap]');
    const lapOutput = swRoot.querySelector('[data-sw-lap-list]');

    let running = true;
    let elapsedMs = 0;
    let lastTs = performance.now();
    let laps = 0;

    function fmt(ms) {
      const totalSec = Math.floor(ms / 1000);
      const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
      const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
      const s = String(totalSec % 60).padStart(2, '0');
      const cs = String(Math.floor((ms % 1000) / 10)).padStart(2, '0');
      return { main: `${h}:${m}:${s}`, cs };
    }

    function tick(now) {
      if (running) elapsedMs += now - lastTs;
      lastTs = now;
      const f = fmt(elapsedMs);
      if (mainDigits) mainDigits.textContent = f.main;
      if (msDigits) msDigits.textContent = '.' + f.cs;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);

    toggleBtn?.addEventListener('click', () => {
      running = !running;
      lastTs = performance.now();
      toggleBtn.textContent = running ? 'PAUSE' : 'START';
      toggleBtn.classList.toggle('active', running);
    });

    resetBtn?.addEventListener('click', () => {
      elapsedMs = 0;
      laps = 0;
      if (lapOutput) lapOutput.textContent = 'Session reset';
    });

    lapBtn?.addEventListener('click', () => {
      laps += 1;
      const f = fmt(elapsedMs);
      if (lapOutput) lapOutput.textContent = `LAP 0${laps} • ${f.main}.${f.cs}`;
    });
  });

  /* 7. Comparison Pill Switcher (Grace Agency vs Traditional Agencies) */
  const compButtons = document.querySelectorAll('[data-comp-tab]');
  const compList = document.getElementById('comparison-list');
  const compTitle = document.getElementById('comparison-title');
  if (compButtons.length && compList) {
    const datasets = {
      grace: {
        title: 'Full-Stack Growth Execution',
        items: [
          'Transparent pricing starting at $100 USD per platform',
          'Custom websites built for speed, SEO & conversion',
          'Hands-free marketing automation & CRM workflows',
          'Direct founder-led communication via WhatsApp, Gmail & Upwork',
        ],
      },
      other: {
        title: 'Traditional Agencies',
        items: [
          'Opaque $3,000+ retainers before seeing clear scope',
          'Slow handoffs between separate web & marketing contractors',
          'Disconnected landing pages with manual spreadsheet follow-ups',
          'Weeks of account-manager delays for minor revisions',
        ],
      },
    };
    compButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.compTab;
        compButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        const data = datasets[key];
        if (data && compTitle) compTitle.textContent = data.title;
        if (data) {
          compList.innerHTML = data.items.map((txt) => `<li>${txt}</li>`).join('');
        }
      });
    });
  }

  /* 8. Scroll Reveal & Count-Up Counters */
  const revealEls = document.querySelectorAll('[data-reveal]');
  const countEls = document.querySelectorAll('[data-count-to]');

  if ('IntersectionObserver' in window) {
    const revObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealEls.forEach((el) => revObs.observe(el));

    const cntObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.dataset.countTo || '0', 10);
          const prefix = el.dataset.prefix || '';
          const suffix = el.dataset.suffix || '';
          const duration = 1200;
          const start = performance.now();

          function frame(now) {
            const p = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - p, 3);
            const val = Math.round(target * eased).toLocaleString();
            el.innerHTML = `${prefix}${val}<span class="plus">${suffix}</span>`;
            if (p < 1) requestAnimationFrame(frame);
          }
          requestAnimationFrame(frame);
          cntObs.unobserve(el);
        });
      },
      { threshold: 0.25 }
    );
    countEls.forEach((el) => cntObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('revealed'));
  }

  /* 9. Platform Category Filter */
  const filterBtns = document.querySelectorAll('[data-service-filter]');
  const filterCards = document.querySelectorAll('[data-service-category]');
  if (filterBtns.length && filterCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.serviceFilter;
        filterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        filterCards.forEach((card) => {
          card.style.display = target === 'all' || card.dataset.serviceCategory === target ? '' : 'none';
        });
      });
    });
  }
})();
