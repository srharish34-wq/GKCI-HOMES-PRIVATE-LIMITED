/* ============================================
   GKCI HOMES — contact.js
   Contact Page Scripts
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ===== HEADER SCROLL =====
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header && (window.scrollY > 60
      ? header.classList.add('scrolled')
      : header.classList.remove('scrolled'));
    document.getElementById('backToTop')
      ?.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  document.getElementById('backToTop')
    ?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ===== HAMBURGER =====
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });
  document.addEventListener('click', e => {
    if (navLinks?.classList.contains('open') &&
        !hamburger.contains(e.target) && !navLinks.contains(e.target)) {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    }
  });

  // ===== SCROLL REVEAL =====
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right')
    .forEach(el => revealObs.observe(el));

  // ===== FAQ ACCORDION =====//

  // ===== FORM VALIDATION & SUBMIT =====
  const form       = document.getElementById('ctForm');
  const submitBtn  = document.getElementById('ctSubmitBtn');
  const successMsg = document.getElementById('ctSuccess');

  if (!form) return;

  // Live validation on blur
  const fields = {
    'ct-name':    { id: 'err-name',    validate: v => v.trim().length >= 2 },
    'ct-phone':   { id: 'err-phone',   validate: v => /^[+\d\s\-()]{8,15}$/.test(v.trim()) },
    'ct-email':   { id: 'err-email',   validate: v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), optional: true },
    'ct-service': { id: 'err-service', validate: v => !!v },
    'ct-message': { id: 'err-message', validate: v => v.trim().length >= 10 },
  };

  Object.entries(fields).forEach(([id, cfg]) => {
    const el = document.getElementById(id);
    if (!el) return;

    el.addEventListener('blur', () => validateField(id, cfg));
    el.addEventListener('input', () => {
      if (el.closest('.ct-field')?.classList.contains('has-error')) {
        validateField(id, cfg);
      }
    });
  });

  function validateField(id, cfg) {
    const el    = document.getElementById(id);
    const errEl = document.getElementById(cfg.id);
    const field = el?.closest('.ct-field');
    if (!el || !field) return true;

    const valid = cfg.validate(el.value);
    field.classList.toggle('has-error', !valid);
    errEl?.classList.toggle('show', !valid);
    return valid;
  }

  function validateAll() {
    let allValid = true;
    Object.entries(fields).forEach(([id, cfg]) => {
      if (!cfg.optional || document.getElementById(id)?.value) {
        if (!validateField(id, cfg)) allValid = false;
      }
    });
    return allValid;
  }

  // Submit handler
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateAll()) return;

    // Loading state
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simulate sending (replace with actual API call / EmailJS / Formspree)
    await simulateSend();

    // Success state
    submitBtn.classList.remove('loading');
    submitBtn.style.display = 'none';
    successMsg.classList.add('show');
    form.reset();

    // Scroll to success
    successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  function simulateSend() {
    return new Promise(resolve => setTimeout(resolve, 1800));
  }

  // ===== INPUT FLOAT LABEL EFFECT =====
  document.querySelectorAll('.ct-input-wrap input, .ct-input-wrap textarea').forEach(el => {
    el.addEventListener('focus', () => {
      el.closest('.ct-input-wrap')?.classList.add('focused');
    });
    el.addEventListener('blur', () => {
      el.closest('.ct-input-wrap')?.classList.remove('focused');
      if (el.value) el.closest('.ct-input-wrap')?.classList.add('filled');
      else el.closest('.ct-input-wrap')?.classList.remove('filled');
    });
  });

  // ===== INFO CARDS STAGGER =====
  const infoCards = document.querySelectorAll('.ct-info-card, .ct-hours-card, .ct-social-card');
  const cardObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        infoCards.forEach((c, i) => {
          setTimeout(() => {
            c.style.opacity = '1';
            c.style.transform = 'translateX(0)';
          }, i * 100);
        });
        cardObs.disconnect();
      }
    });
  }, { threshold: 0.1 });

  infoCards.forEach(c => {
    c.style.cssText = 'opacity:0;transform:translateX(24px);transition:opacity 0.5s ease,transform 0.5s ease,border-color 0.3s,background 0.3s;';
  });
  if (infoCards[0]) cardObs.observe(infoCards[0]);

  // ===== CHIP HOVER RIPPLE =====
  document.querySelectorAll('.ct-chip').forEach(chip => {
    chip.addEventListener('mouseenter', () => {
      chip.style.transition = 'all 0.25s ease';
    });
  });

  // ===== SCROLL PROGRESS BAR =====
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#2E7D32,#76C442);z-index:9999;width:0;pointer-events:none;transition:width 0.1s;';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
    bar.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });

  // ===== FLOATING BUTTONS ENTRANCE =====
  setTimeout(() => {
    const fb = document.getElementById('floatingButtons');
    if (fb) {
      Object.assign(fb.style, {
        opacity: '0', transform: 'translateX(60px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease'
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fb.style.opacity = '1';
        fb.style.transform = 'translateX(0)';
      }));
    }
  }, 800);

  // ===== PHONE NUMBER FORMATTER =====
  const phoneInput = document.getElementById('ct-phone');
  if (phoneInput) {
    phoneInput.addEventListener('input', () => {
      let val = phoneInput.value.replace(/[^\d+\s]/g, '');
      phoneInput.value = val;
    });
  }

  // ===== MAP CARD ENTRANCE =====
  const mapCard = document.querySelector('.ct-map-card');
  if (mapCard) {
    const mapObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          mapCard.style.animation = 'fadeInLeft 0.5s ease forwards';
          mapObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    mapObs.observe(document.querySelector('.ct-map-wrap') || mapCard);
  }

  // Inject map card animation
  const style = document.createElement('style');
  style.textContent = `
    .ct-map-card { animation: none; }
    @keyframes fadeInLeft {
      from { opacity: 0; transform: translateX(-20px); }
      to   { opacity: 1; transform: translateX(0); }
    }
    .ct-input-wrap.focused input,
    .ct-input-wrap.focused textarea,
    .ct-input-wrap.focused select {
      border-color: var(--green-main);
      box-shadow: 0 0 0 3px rgba(46,125,50,0.1);
    }
  `;
  document.head.appendChild(style);

  console.log('%c📞 GKCI Contact Page', 'color:#5CB85C;font-size:16px;font-weight:bold;');
});