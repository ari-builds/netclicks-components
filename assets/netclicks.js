(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function initRotators() {
    document.querySelectorAll('[data-nc-rotator]').forEach((rotator) => {
      let words;
      try {
        words = JSON.parse(rotator.dataset.words || '[]');
      } catch {
        return;
      }
      if (!Array.isArray(words) || words.length < 2 || words.some((word) => typeof word !== 'string')) return;

      let index = 0;
      let timer;
      const showNext = () => {
        index = (index + 1) % words.length;
        rotator.classList.add('is-changing');
        window.setTimeout(() => {
          rotator.textContent = words[index];
          rotator.classList.remove('is-changing');
        }, reduceMotion.matches ? 0 : 180);
      };
      const stop = () => window.clearInterval(timer);
      const start = () => {
        stop();
        if (!reduceMotion.matches && !document.hidden) timer = window.setInterval(showNext, 3200);
      };

      rotator.closest('section')?.addEventListener('mouseenter', stop);
      rotator.closest('section')?.addEventListener('mouseleave', start);
      rotator.closest('section')?.addEventListener('focusin', stop);
      rotator.closest('section')?.addEventListener('focusout', start);
      document.addEventListener('visibilitychange', start);
      reduceMotion.addEventListener('change', start);
      start();
    });
  }

  function initFunnels() {
    document.querySelectorAll('[data-nc-funnel]').forEach((section) => {
      const form = section.querySelector('form');
      if (!form) return;
      const steps = [...section.querySelectorAll('[data-nc-step]')];
      const next = section.querySelector('[data-nc-next]');
      const back = section.querySelector('[data-nc-back]');
      const actions = section.querySelector('.nc-funnel__actions');
      const summary = section.querySelector('[data-nc-summary]');
      const progressText = section.querySelector('[data-nc-progress-text]');
      const progressBar = section.querySelector('[data-nc-progress-bar]');
      const copyButton = section.querySelector('[data-nc-copy]');
      const mail = section.querySelector('[data-nc-mail]');
      const text = section.querySelector('[data-nc-text]');
      const configNote = section.querySelector('[data-nc-config-note]');
      let current = 0;
      let requestText = '';

      const errorFor = (step) => step.querySelector('[data-nc-error]');
      const validate = (step) => {
        const required = [...step.querySelectorAll('[required]')];
        const valid = required.every((field) => {
          if (field.type === 'radio') return step.querySelector(`input[name="${field.name}"]:checked`);
          return field.value.trim() !== '';
        });
        const error = errorFor(step);
        if (error) error.hidden = valid;
        return valid;
      };

      const showStep = (index, focus = true) => {
        current = index;
        steps.forEach((step, stepIndex) => {
          step.hidden = stepIndex !== current;
          step.setAttribute('aria-hidden', String(stepIndex !== current));
          const error = errorFor(step);
          if (error) error.hidden = true;
        });
        back.hidden = current === 0;
        next.textContent = current === steps.length - 1 ? 'Build request summary' : 'Next';
        progressText.textContent = `Step ${current + 1} of ${steps.length}`;
        progressBar.style.width = `${((current + 1) / steps.length) * 100}%`;
        if (focus) {
          const first = steps[current].querySelector('input:not([type="radio"]), select, textarea, input[type="radio"]');
          first?.focus({ preventScroll: true });
        }
      };

      const finish = () => {
        if (!validate(steps[current])) return;
        const values = new FormData(form);
        const labels = { work: 'Work', priority: 'Priority', notes: 'Notes', name: 'Name', contact: 'Contact' };
        const list = summary.querySelector('dl');
        list.replaceChildren();
        const lines = [];
        Object.entries(labels).forEach(([key, label]) => {
          const value = values.get(key);
          if (!value) return;
          const term = document.createElement('dt');
          const detail = document.createElement('dd');
          term.textContent = label;
          detail.textContent = value;
          list.append(term, detail);
          lines.push(`${label}: ${value}`);
        });
        requestText = `Quote request\n\n${lines.join('\n')}`;
        steps.forEach((step) => { step.hidden = true; step.setAttribute('aria-hidden', 'true'); });
        actions.hidden = true;
        summary.hidden = false;
        progressText.textContent = 'Request ready';
        progressBar.style.width = '100%';
        copyButton.focus({ preventScroll: true });

        const email = section.dataset.ncEmail?.trim();
        const phone = section.dataset.ncPhone?.replace(/[^+\d]/g, '');
        if (email) {
          mail.hidden = false;
          mail.href = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Quote request')}&body=${encodeURIComponent(requestText)}`;
        }
        if (phone) {
          text.hidden = false;
          text.href = `sms:${phone}?&body=${encodeURIComponent(requestText)}`;
        }
        configNote.hidden = Boolean(email || phone);
      };

      next.addEventListener('click', () => {
        if (!validate(steps[current])) return;
        if (current === steps.length - 1) finish();
        else showStep(current + 1);
      });
      back.addEventListener('click', () => showStep(current - 1));
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        if (!validate(steps[current])) return;
        if (current === steps.length - 1) finish();
        else showStep(current + 1);
      });
      copyButton.addEventListener('click', async () => {
        let copied = false;
        try {
          if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(requestText);
            copied = true;
          }
        } catch {
          copied = false;
        }
        if (!copied) {
          const helper = document.createElement('textarea');
          helper.value = requestText;
          helper.setAttribute('readonly', '');
          helper.style.position = 'fixed';
          helper.style.opacity = '0';
          document.body.appendChild(helper);
          helper.select();
          try { copied = document.execCommand('copy'); } catch { copied = false; }
          helper.remove();
        }
        copyButton.textContent = copied ? 'Copied' : 'Select and copy';
        window.setTimeout(() => { copyButton.textContent = 'Copy summary'; }, 1800);
      });
      showStep(0, false);
    });
  }

  function initContactBars() {
    document.querySelectorAll('[data-nc-contact]').forEach((bar) => {
      const phone = bar.dataset.ncPhone?.replace(/[^+\d]/g, '');
      const call = bar.querySelector('[data-nc-call]');
      const text = bar.querySelector('[data-nc-text]');
      const note = bar.querySelector('[data-nc-contact-note]');
      if (!phone) {
        [call, text].forEach((link) => {
          link.setAttribute('aria-disabled', 'true');
          link.setAttribute('title', 'Add data-nc-phone to enable this button');
          link.removeAttribute('href');
          link.addEventListener('click', (event) => event.preventDefault());
        });
        if (note) note.hidden = true;
        return;
      }
      call.href = `tel:${phone}`;
      text.href = `sms:${phone}?&body=${encodeURIComponent('Hi, I have a question about my project.')}`;
      if (note) note.hidden = true;
    });
  }

  function initEstimators() {
    document.querySelectorAll('[data-nc-estimator]').forEach((section) => {
      const quantity = section.querySelector('[name="quantity"]');
      const rate = section.querySelector('[name="rate"]');
      const extras = section.querySelector('[name="extras"]');
      const total = section.querySelector('[data-nc-total]');
      const math = section.querySelector('[data-nc-math]');
      const down = section.querySelector('[data-nc-quantity-down]');
      const up = section.querySelector('[data-nc-quantity-up]');
      const use = section.querySelector('[data-nc-use-estimate]');
      if (!quantity || !rate || !extras || !total || !math) return;

      let money;
      try {
        money = new Intl.NumberFormat('en-US', { style: 'currency', currency: section.dataset.currency || 'USD' });
      } catch {
        money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
      }
      const numberOf = (field, fallback) => {
        const value = Number.parseFloat(field.value);
        return Number.isFinite(value) ? value : fallback;
      };

      const calculate = () => {
        const count = Math.max(1, Math.min(9999, Math.round(numberOf(quantity, 1))));
        const unitRate = Math.max(0, numberOf(rate, 0));
        const extraCost = Math.max(0, numberOf(extras, 0));
        const amount = (count * unitRate) + extraCost;
        total.textContent = money.format(amount);
        math.textContent = `${count} ${count === 1 ? 'unit' : 'units'} × ${money.format(unitRate)} + ${money.format(extraCost)} extras`;
        return amount;
      };

      const normalize = () => {
        quantity.value = String(Math.max(1, Math.min(9999, Math.round(numberOf(quantity, 1)))));
        rate.value = String(Math.max(0, numberOf(rate, 0)));
        extras.value = String(Math.max(0, numberOf(extras, 0)));
        calculate();
      };
      [quantity, rate, extras].forEach((field) => {
        field.addEventListener('input', calculate);
        field.addEventListener('change', normalize);
      });
      down?.addEventListener('click', () => { quantity.value = String(Math.max(1, Math.round(numberOf(quantity, 1)) - 1)); calculate(); });
      up?.addEventListener('click', () => { quantity.value = String(Math.min(9999, Math.round(numberOf(quantity, 1)) + 1)); calculate(); });
      use?.addEventListener('click', () => {
        const amount = calculate();
        const notes = document.querySelector('#quote textarea[name="notes"]');
        if (notes) notes.value = `Planning estimate from the component demo: ${money.format(amount)}.`;
      });
      calculate();
    });
  }

  function initComparisons() {
    document.querySelectorAll('[data-nc-compare]').forEach((compare) => {
      const stage = compare.querySelector('.nc-compare__stage');
      const range = compare.querySelector('.nc-compare__range');
      if (!stage || !range) return;
      const apply = () => {
        const value = Number(range.value);
        stage.style.setProperty('--nc-split', `${value}%`);
        range.setAttribute('aria-valuetext', `${value}% before, ${100 - value}% after`);
      };
      range.addEventListener('input', apply);
      apply();
    });
  }

  function initReviews() {
    document.querySelectorAll('[data-nc-reviews]').forEach((section) => {
      const dataNode = section.querySelector('[data-nc-review-data]');
      const list = section.querySelector('[data-nc-review-list]');
      const empty = section.querySelector('[data-nc-review-empty]');
      const count = section.querySelector('[data-nc-review-count]');
      if (!dataNode || !list || !empty || !count) return;

      let supplied = [];
      try { supplied = JSON.parse(dataNode.textContent); } catch { supplied = []; }
      if (!Array.isArray(supplied)) supplied = [];
      const valid = supplied.filter((review) => {
        if (!review || typeof review.text !== 'string' || typeof review.name !== 'string' || typeof review.url !== 'string') return false;
        if (!review.text.trim() || !review.name.trim()) return false;
        try {
          const url = new URL(review.url);
          return url.protocol === 'https:' || url.protocol === 'http:';
        } catch { return false; }
      });

      valid.forEach((review) => {
        const card = document.createElement('figure');
        card.className = 'nc-review-card';
        const quote = document.createElement('blockquote');
        quote.textContent = review.text.trim();
        const caption = document.createElement('figcaption');
        const source = document.createElement('a');
        source.href = review.url;
        source.target = '_blank';
        source.rel = 'noopener';
        source.textContent = review.name.trim();
        caption.append('Review by ', source, ' · Original source');
        card.append(quote, caption);
        list.appendChild(card);
      });
      empty.hidden = valid.length > 0;
      count.textContent = `${valid.length} shown`;
    });
  }

  function initMaps() {
    document.querySelectorAll('[data-nc-map]').forEach((map) => {
      const lat = Number.parseFloat(map.dataset.lat);
      const lon = Number.parseFloat(map.dataset.lon);
      const span = Number.parseFloat(map.dataset.span) || 0.18;
      const frame = map.querySelector('iframe');
      const link = map.querySelector('[data-nc-map-link]');
      if (!Number.isFinite(lat) || !Number.isFinite(lon) || !frame || !link) return;
      const bbox = `${lon - span},${lat - (span / 2)},${lon + span},${lat + (span / 2)}`;
      frame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bbox)}&layer=mapnik&marker=${encodeURIComponent(`${lat},${lon}`)}`;
      link.href = `https://www.openstreetmap.org/?mlat=${encodeURIComponent(lat)}&mlon=${encodeURIComponent(lon)}#map=12/${encodeURIComponent(lat)}/${encodeURIComponent(lon)}`;
    });
  }

  function initGoogleSources() {
    document.querySelectorAll('[data-nc-google]').forEach((link) => {
      const source = link.dataset.source?.trim() || window.location.hostname;
      if (!source) return;
      const url = new URL('https://www.google.com/preferences/source');
      url.searchParams.set('q', source);
      link.href = url.toString();
    });
  }

  function initReveals() {
    const items = document.querySelectorAll('.nc-reveal');
    if (!items.length || reduceMotion.matches || !('IntersectionObserver' in window)) {
      items.forEach((item) => item.classList.add('is-visible'));
      return;
    }

    document.documentElement.classList.add('nc-reveal-ready');
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px' });
    items.forEach((item) => observer.observe(item));
  }

  function init() {
    initRotators();
    initFunnels();
    initContactBars();
    initEstimators();
    initComparisons();
    initReviews();
    initMaps();
    initGoogleSources();
    initReveals();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
