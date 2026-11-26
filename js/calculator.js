/* ==========================================================================
   GRACE AGENCY — Interactive Multi-Service Price Calculator ($100+ Minimums)
   Supports: Website (Platform + Pages + Price), SEO, Email Marketing, Automation
   ========================================================================== */

(function () {
  'use strict';

  const root = document.getElementById('quote-calculator');
  if (!root) return;

  const PAGE_OPTIONS = [
    { id: '1', label: '1 Page (Landing)', minPrice: 100 },
    { id: '3', label: '3 Pages (Starter)', minPrice: 180 },
    { id: '5', label: '5 Pages (Business)', minPrice: 280 },
    { id: '8', label: '8 Pages (Growth)', minPrice: 420 },
    { id: '12', label: '12+ Pages / Store', minPrice: 600 },
  ];

  const state = {
    website: {
      enabled: true,
      platform: 'Wix',
      pages: '1',
      price: 100,
    },
    seo: {
      enabled: true,
      tier: 'Starter On-Page & Indexing',
      price: 100,
    },
    email: {
      enabled: false,
      platform: 'Klaviyo',
      tier: 'Welcome Flow & Setup',
      price: 100,
    },
    automation: {
      enabled: true,
      platform: 'Zapier',
      tier: '1–2 Core Integrations',
      price: 100,
    },
  };

  // Hydrate preset from URL query string (e.g. ?preset=wix-example or ?service=email)
  const params = new URLSearchParams(window.location.search);
  const presetParam = params.get('preset');
  const serviceParam = params.get('service');

  if (serviceParam === 'website') {
    state.website.enabled = true;
    state.seo.enabled = false;
    state.email.enabled = false;
    state.automation.enabled = false;
  } else if (serviceParam === 'email') {
    state.website.enabled = false;
    state.seo.enabled = false;
    state.email.enabled = true;
    state.automation.enabled = false;
  } else if (serviceParam === 'automation') {
    state.website.enabled = false;
    state.seo.enabled = false;
    state.email.enabled = false;
    state.automation.enabled = true;
  } else if (serviceParam === 'seo') {
    state.website.enabled = false;
    state.seo.enabled = true;
    state.email.enabled = false;
    state.automation.enabled = false;
  } else if (presetParam === 'full-growth') {
    state.website = { enabled: true, platform: 'Webflow', pages: '5', price: 280 };
    state.seo = { enabled: true, tier: 'Technical + Speed + Schema', price: 180 };
    state.email = { enabled: true, platform: 'Klaviyo', tier: 'Multi-Flow Automation', price: 200 };
    state.automation = { enabled: true, platform: 'Make (Integromat)', tier: '3–5 Multi-Step Workflows', price: 200 };
  }

  const cards = {
    website: document.getElementById('card-website'),
    seo: document.getElementById('card-seo'),
    email: document.getElementById('card-email'),
    automation: document.getElementById('card-automation'),
  };

  const receiptLinesEl = document.getElementById('receipt-lines');
  const receiptTotalEl = document.getElementById('receipt-total');
  const receiptCountEl = document.getElementById('receipt-service-count');
  const hiddenSummaryInput = document.getElementById('quote-summary-input');
  const copyQuoteBtn = document.getElementById('copy-quote-btn');
  const whatsappSendBtn = document.getElementById('send-whatsapp-btn');
  const emailSendBtn = document.getElementById('send-email-btn');
  const formStatusEl = document.getElementById('form-status-banner');
  const quoteForm = document.getElementById('grace-project-form');

  function clampPrice(val, floor = 100) {
    const parsed = Number(val);
    if (Number.isNaN(parsed) || parsed < floor) return floor;
    return Math.round(parsed);
  }

  function syncUI() {
    // Sync toggle cards
    Object.keys(cards).forEach((key) => {
      const card = cards[key];
      if (!card) return;
      const isOn = state[key].enabled;
      card.classList.toggle('active', isOn);
      const check = card.querySelector('.check-square');
      if (check) check.textContent = isOn ? '✓' : '';
    });

    // Sync Website inputs
    const webPlatformSel = document.getElementById('web-platform-select');
    const webPriceRange = document.getElementById('web-price-range');
    const webPriceNum = document.getElementById('web-price-number');
    if (webPlatformSel) webPlatformSel.value = state.website.platform;
    if (webPriceRange) webPriceRange.value = String(Math.min(2500, state.website.price));
    if (webPriceNum) webPriceNum.value = String(state.website.price);

    document.querySelectorAll('[data-web-page]').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.webPage === state.website.pages);
    });

    // Sync SEO inputs
    const seoPriceRange = document.getElementById('seo-price-range');
    const seoPriceNum = document.getElementById('seo-price-number');
    if (seoPriceRange) seoPriceRange.value = String(Math.min(1500, state.seo.price));
    if (seoPriceNum) seoPriceNum.value = String(state.seo.price);
    document.querySelectorAll('[data-seo-tier]').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.seoTier === state.seo.tier);
    });

    // Sync Email inputs
    const emailPlatformSel = document.getElementById('email-platform-select');
    const emailPriceRange = document.getElementById('email-price-range');
    const emailPriceNum = document.getElementById('email-price-number');
    if (emailPlatformSel) emailPlatformSel.value = state.email.platform;
    if (emailPriceRange) emailPriceRange.value = String(Math.min(1500, state.email.price));
    if (emailPriceNum) emailPriceNum.value = String(state.email.price);
    document.querySelectorAll('[data-email-tier]').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.emailTier === state.email.tier);
    });

    // Sync Automation inputs
    const autoPlatformSel = document.getElementById('auto-platform-select');
    const autoPriceRange = document.getElementById('auto-price-range');
    const autoPriceNum = document.getElementById('auto-price-number');
    if (autoPlatformSel) autoPlatformSel.value = state.automation.platform;
    if (autoPriceRange) autoPriceRange.value = String(Math.min(2000, state.automation.price));
    if (autoPriceNum) autoPriceNum.value = String(state.automation.price);
    document.querySelectorAll('[data-auto-tier]').forEach((btn) => {
      btn.classList.toggle('selected', btn.dataset.autoTier === state.automation.tier);
    });

    renderReceipt();
  }

  function buildLineItems() {
    const items = [];
    if (state.website.enabled) {
      const pageObj = PAGE_OPTIONS.find((p) => p.id === state.website.pages);
      const pageLabel = pageObj ? pageObj.label : `${state.website.pages} Pages`;
      items.push({
        title: `Website Design & Dev (${state.website.platform})`,
        detail: pageLabel,
        price: state.website.price,
      });
    }
    if (state.seo.enabled) {
      items.push({
        title: 'SEO & Search Visibility',
        detail: state.seo.tier,
        price: state.seo.price,
      });
    }
    if (state.email.enabled) {
      items.push({
        title: `Email Marketing (${state.email.platform})`,
        detail: state.email.tier,
        price: state.email.price,
      });
    }
    if (state.automation.enabled) {
      items.push({
        title: `Automation & Integration (${state.automation.platform})`,
        detail: state.automation.tier,
        price: state.automation.price,
      });
    }
    return items;
  }

  function renderReceipt() {
    const items = buildLineItems();
    const total = items.reduce((sum, item) => sum + item.price, 0);

    if (receiptCountEl) {
      receiptCountEl.textContent = `${items.length} SERVICE${items.length === 1 ? '' : 'S'} SELECTED`;
    }

    if (receiptLinesEl) {
      if (items.length === 0) {
        receiptLinesEl.innerHTML =
          '<p style="color:#94a3b8;font-size:0.88rem;">Select at least one service on the left to calculate your project total (each service starts at $100 USD).</p>';
      } else {
        receiptLinesEl.innerHTML = items
          .map(
            (item) => `
            <div class="receipt-line">
              <div>
                <div style="font-weight:600;color:#f8fafc;">${item.title}</div>
                <div style="font-family:var(--font-mono);font-size:0.72rem;color:#94a3b8;">${item.detail}</div>
              </div>
              <div style="font-family:var(--font-mono);font-weight:700;color:#60a5fa;white-space:nowrap;">$${item.price.toLocaleString()}</div>
            </div>`
          )
          .join('');
      }
    }

    if (receiptTotalEl) {
      receiptTotalEl.textContent = `$${total.toLocaleString()} USD`;
    }

    if (hiddenSummaryInput) {
      hiddenSummaryInput.value = formatPlainTextQuote(items, total);
    }
  }

  function formatPlainTextQuote(items, total) {
    const name = (document.getElementById('client-name')?.value || '').trim();
    const email = (document.getElementById('client-email')?.value || '').trim();
    const company = (document.getElementById('client-company')?.value || '').trim();
    const notes = (document.getElementById('client-notes')?.value || '').trim();

    const lines = ['GRACE AGENCY — CUSTOM PROJECT ESTIMATE', '----------------------------------------'];
    if (name) lines.push(`Client: ${name}`);
    if (email) lines.push(`Email: ${email}`);
    if (company) lines.push(`Brand/URL: ${company}`);
    lines.push('', 'Selected Services:');
    items.forEach((it, idx) => {
      lines.push(`${idx + 1}. ${it.title} — ${it.detail}: $${it.price} USD`);
    });
    lines.push('', `TOTAL ESTIMATE: $${total} USD`);
    if (notes) lines.push('', `Notes: ${notes}`);
    return lines.join('\n');
  }

  // Card toggle headers
  Object.keys(cards).forEach((key) => {
    const card = cards[key];
    if (!card) return;
    const header = card.querySelector('.service-toggle-header');
    if (header) {
      header.addEventListener('click', () => {
        state[key].enabled = !state[key].enabled;
        syncUI();
      });
    }
  });

  // Website platform, page buttons, and price slider/input
  document.getElementById('web-platform-select')?.addEventListener('change', (e) => {
    state.website.platform = e.target.value;
    renderReceipt();
  });

  document.querySelectorAll('[data-web-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.website.pages = btn.dataset.webPage;
      const pagePrice = parseInt(btn.dataset.minPrice || '100', 10);
      state.website.price = clampPrice(pagePrice, 100);
      syncUI();
    });
  });

  document.getElementById('web-price-range')?.addEventListener('input', (e) => {
    state.website.price = clampPrice(e.target.value, 100);
    syncUI();
  });
  document.getElementById('web-price-number')?.addEventListener('change', (e) => {
    state.website.price = clampPrice(e.target.value, 100);
    syncUI();
  });

  // SEO tier & price
  document.querySelectorAll('[data-seo-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.seo.tier = btn.dataset.seoTier;
      state.seo.price = clampPrice(btn.dataset.minPrice || '100', 100);
      syncUI();
    });
  });
  document.getElementById('seo-price-range')?.addEventListener('input', (e) => {
    state.seo.price = clampPrice(e.target.value, 100);
    syncUI();
  });
  document.getElementById('seo-price-number')?.addEventListener('change', (e) => {
    state.seo.price = clampPrice(e.target.value, 100);
    syncUI();
  });

  // Email platform, tier & price
  document.getElementById('email-platform-select')?.addEventListener('change', (e) => {
    state.email.platform = e.target.value;
    renderReceipt();
  });
  document.querySelectorAll('[data-email-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.email.tier = btn.dataset.emailTier;
      state.email.price = clampPrice(btn.dataset.minPrice || '100', 100);
      syncUI();
    });
  });
  document.getElementById('email-price-range')?.addEventListener('input', (e) => {
    state.email.price = clampPrice(e.target.value, 100);
    syncUI();
  });
  document.getElementById('email-price-number')?.addEventListener('change', (e) => {
    state.email.price = clampPrice(e.target.value, 100);
    syncUI();
  });

  // Automation platform, tier & price
  document.getElementById('auto-platform-select')?.addEventListener('change', (e) => {
    state.automation.platform = e.target.value;
    renderReceipt();
  });
  document.querySelectorAll('[data-auto-tier]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.automation.tier = btn.dataset.autoTier;
      state.automation.price = clampPrice(btn.dataset.minPrice || '100', 100);
      syncUI();
    });
  });
  document.getElementById('auto-price-range')?.addEventListener('input', (e) => {
    state.automation.price = clampPrice(e.target.value, 100);
    syncUI();
  });
  document.getElementById('auto-price-number')?.addEventListener('change', (e) => {
    state.automation.price = clampPrice(e.target.value, 100);
    syncUI();
  });

  // Quick Presets (including explicit Wix 1-Page + SEO + Integration = $300 example)
  document.getElementById('preset-wix-example')?.addEventListener('click', () => {
    state.website = { enabled: true, platform: 'Wix', pages: '1', price: 100 };
    state.seo = { enabled: true, tier: 'Starter On-Page & Indexing', price: 100 };
    state.email = { enabled: false, platform: 'Klaviyo', tier: 'Welcome Flow & Setup', price: 100 };
    state.automation = { enabled: true, platform: 'Zapier', tier: '1–2 Core Integrations', price: 100 };
    syncUI();
  });

  document.getElementById('preset-full-suite')?.addEventListener('click', () => {
    state.website = { enabled: true, platform: 'Webflow', pages: '5', price: 280 };
    state.seo = { enabled: true, tier: 'Technical + Speed + Schema', price: 180 };
    state.email = { enabled: true, platform: 'Klaviyo', tier: 'Multi-Flow Automation', price: 200 };
    state.automation = { enabled: true, platform: 'Make (Integromat)', tier: '3–5 Multi-Step Workflows', price: 200 };
    syncUI();
  });

  // Copy Quote
  copyQuoteBtn?.addEventListener('click', () => {
    const items = buildLineItems();
    const total = items.reduce((s, i) => s + i.price, 0);
    const text = formatPlainTextQuote(items, total);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showStatus('Quote summary copied to clipboard! You can paste it into Gmail, WhatsApp, or Upwork.');
      });
    } else {
      showStatus('Ready! Use the Email or WhatsApp buttons below to send your itemized quote.');
    }
  });

  // Send via WhatsApp (+2349133304431)
  whatsappSendBtn?.addEventListener('click', () => {
    const items = buildLineItems();
    if (!items.length) {
      showStatus('Please select at least one service before sending.');
      return;
    }
    const total = items.reduce((s, i) => s + i.price, 0);
    const message = formatPlainTextQuote(items, total);
    const waUrl = `https://wa.me/2349133304431?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    showStatus('Opening WhatsApp (+2349133304431) with your itemized $' + total + ' USD quote!');
  });

  // Send via Email (graceagencyb@gmail.com)
  function openEmailQuote() {
    const items = buildLineItems();
    if (!items.length) {
      showStatus('Please select at least one service before sending.');
      return;
    }
    const total = items.reduce((s, i) => s + i.price, 0);
    const subject = `Grace Agency Project Inquiry — $${total} USD Estimate`;
    const body = formatPlainTextQuote(items, total);
    window.location.href = `mailto:graceagencyb@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    showStatus('Launching your email client to graceagencyb@gmail.com with your $' + total + ' USD breakdown.');
  }

  emailSendBtn?.addEventListener('click', openEmailQuote);

  quoteForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    openEmailQuote();
  });

  function showStatus(msg) {
    if (!formStatusEl) return;
    formStatusEl.textContent = msg;
    formStatusEl.style.display = 'block';
  }

  syncUI();
})();
