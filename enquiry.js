/* ============================================
   GKCI HOMES — enquiry.js
   Enquiry / Get Free Quote Page Scripts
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

  // ===== MULTI-STEP FORM ENGINE =====
  let currentStep = 1;
  const totalSteps = 3;

  const steps      = document.querySelectorAll('.eq-form-step');
  const stepDots   = document.querySelectorAll('.eq-step');
  const stepLines  = document.querySelectorAll('.eq-step-line');

  function goToStep(next, direction = 'forward') {
    // Hide current
    const currentEl = document.getElementById(`eq-step-${currentStep}`);
    if (currentEl) {
      currentEl.classList.remove('active', 'going-back');
    }

    // Show next
    currentStep = next;
    const nextEl = document.getElementById(`eq-step-${currentStep}`);
    if (nextEl) {
      nextEl.classList.add('active');
      if (direction === 'back') nextEl.classList.add('going-back');
      else nextEl.classList.remove('going-back');
    }

    updateStepUI();

    // Scroll form wrap to top
    const formWrap = document.getElementById('eq-form-wrap');
    if (formWrap) formWrap.scrollTop = 0;

    // On mobile — scroll right pane to top
    const rightPane = document.querySelector('.eq-hero-right');
    if (rightPane) rightPane.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateStepUI() {
    stepDots.forEach((dot, i) => {
      const stepNum = i + 1; // Steps are 1-indexed, but dots include lines between
      // Actually dots are every other element — skip, use data-step
    });

    // Update step indicator dots
    document.querySelectorAll('.eq-step').forEach(dot => {
      const n = parseInt(dot.dataset.step);
      dot.classList.remove('active', 'done');
      if (n === currentStep) dot.classList.add('active');
      if (n < currentStep)  dot.classList.add('done');
    });

    // Update connector lines
    document.querySelectorAll('.eq-step-line').forEach((line, i) => {
      line.classList.toggle('done', i + 1 < currentStep);
    });
  }

  // ===== STEP 1 VALIDATION =====
  const step1Rules = {
    'eq-name':  v => v.trim().length >= 2,
    'eq-phone': v => /^[+\d\s\-()]{8,15}$/.test(v.trim()),
    'eq-email': v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), // optional
    'eq-city':  v => v.trim().length >= 2,
  };

  const step2Rules = {
    'eq-proj-type': v => !!v,
    'eq-budget':    v => !!v,
  };

  const step3Rules = {
    'eq-message': v => v.trim().length >= 15,
  };

  function validateStep(rules) {
    let valid = true;
    Object.entries(rules).forEach(([id, fn]) => {
      const el    = document.getElementById(id);
      const errId = `eq-err-${id.replace('eq-', '')}`;
      const errEl = document.getElementById(errId);
      const field = el?.closest('.eq-field');
      if (!el) return;

      const ok = fn(el.value);
      field?.classList.toggle('has-error', !ok);
      errEl?.classList.toggle('show', !ok);
      if (!ok) valid = false;
    });
    return valid;
  }

  // Service card validation
  function validateService() {
    const serviceInput = document.getElementById('eq-service');
    const errEl = document.getElementById('eq-err-service');
    const valid = !!serviceInput?.value;
    errEl?.classList.toggle('show', !valid);
    return valid;
  }

  // Live validation on blur
  Object.entries({ ...step1Rules, ...step2Rules, ...step3Rules }).forEach(([id, fn]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', () => {
      const errId = `eq-err-${id.replace('eq-', '')}`;
      const errEl = document.getElementById(errId);
      const field = el.closest('.eq-field');
      const ok = fn(el.value);
      field?.classList.toggle('has-error', !ok);
      errEl?.classList.toggle('show', !ok);
    });
    el.addEventListener('input', () => {
      if (el.closest('.eq-field')?.classList.contains('has-error')) {
        const errId = `eq-err-${id.replace('eq-', '')}`;
        const errEl = document.getElementById(errId);
        const field = el.closest('.eq-field');
        const ok = fn(el.value);
        field?.classList.toggle('has-error', !ok);
        errEl?.classList.toggle('show', !ok);
      }
    });
  });

  // ===== NEXT / BACK BUTTONS =====
  document.getElementById('eq-next-1')?.addEventListener('click', () => {
    if (validateStep(step1Rules)) goToStep(2);
  });

  document.getElementById('eq-next-2')?.addEventListener('click', () => {
    const svcValid = validateService();
    const projValid = validateStep(step2Rules);
    if (svcValid && projValid) goToStep(3);
  });

  document.getElementById('eq-back-2')?.addEventListener('click', () => goToStep(1, 'back'));
  document.getElementById('eq-back-3')?.addEventListener('click', () => goToStep(2, 'back'));

  // ===== SERVICE CARD SELECTOR =====
  const serviceCards  = document.querySelectorAll('.eq-sc-card');
  const serviceInput  = document.getElementById('eq-service');

  serviceCards.forEach(card => {
    card.addEventListener('click', () => {
      serviceCards.forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      if (serviceInput) serviceInput.value = card.dataset.value;
      // Clear service error
      document.getElementById('eq-err-service')?.classList.remove('show');

      // Add pulse animation
      card.style.transform = 'scale(0.97)';
      setTimeout(() => { card.style.transform = ''; }, 150);
    });
  });

  // ===== FORM SUBMIT =====
  const form       = document.getElementById('eqForm');
  const submitBtn  = document.getElementById('eqSubmitBtn');
  const successEl  = document.getElementById('eqSuccess');
  const refNumEl   = document.getElementById('eqRefNum');
  const formWrap   = document.getElementById('eq-form-wrap');

  form?.addEventListener('submit', async e => {
    e.preventDefault();

    // Validate step 3
    if (!validateStep(step3Rules)) return;

    // Loading
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Generate ref number
    const ref = 'GKCI-' + Date.now().toString(36).toUpperCase().slice(-6);
    if (refNumEl) refNumEl.textContent = ref;

    // Show success — hide form steps, show success
    document.querySelectorAll('.eq-form-step').forEach(s => s.classList.remove('active'));
    document.querySelector('.eq-steps')?.style.setProperty('display', 'none');
    if (successEl) successEl.classList.add('show');

    // Scroll success into view
    successEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // ===== KEYBOARD NAVIGATION =====
  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && e.target.tagName !== 'BUTTON') {
      if (currentStep === 1) document.getElementById('eq-next-1')?.click();
      if (currentStep === 2) document.getElementById('eq-next-2')?.click();
    }
  });

  // ===== PROGRESS BAR =====
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#2E7D32,#76C442);z-index:9999;width:0;pointer-events:none;transition:width 0.1s;';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)) * 100;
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

  // ===== TRUST BADGE ENTRANCE =====
  const badges = document.querySelectorAll('.eq-tb-item');
  badges.forEach((badge, i) => {
    badge.style.cssText = `opacity:0;transform:translateX(-20px);transition:opacity 0.45s ease ${0.2 + i*0.1}s, transform 0.45s ease ${0.2+i*0.1}s;`;
    setTimeout(() => {
      badge.style.opacity = '1';
      badge.style.transform = 'translateX(0)';
    }, 400 + i * 120);
  });

  // ===== HERO STATS COUNTER =====
  const statNums = document.querySelectorAll('.eq-hs-num');
  const statTargets = [100, 14, 500];
  const statSuffixes = ['+', '+', '+'];

  const statObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        statNums.forEach((el, i) => {
          const target = statTargets[i];
          if (!target) return;
          const dur = 1800;
          const start = performance.now();
          const ease = t => 1 - Math.pow(1 - t, 3);
          (function tick(now) {
            const p = Math.min((now - start) / dur, 1);
            el.textContent = Math.floor(ease(p) * target) + statSuffixes[i];
            if (p < 1) requestAnimationFrame(tick);
            else el.textContent = target + statSuffixes[i];
          })(start);
        });
        statObs.disconnect();
      }
    });
  }, { threshold: 0.5 });

  if (statNums[0]) statObs.observe(statNums[0]);

  // ===== FORM FIELD FOCUS EFFECT =====
  document.querySelectorAll('.eq-input-wrap input, .eq-input-wrap textarea, .eq-input-wrap select').forEach(el => {
    el.addEventListener('focus', () => el.closest('.eq-input-wrap')?.classList.add('focused'));
    el.addEventListener('blur',  () => el.closest('.eq-input-wrap')?.classList.remove('focused'));
  });

  // Focus style
  const focusStyle = document.createElement('style');
  focusStyle.textContent = `
    .eq-input-wrap.focused { position: relative; }
    .eq-input-wrap.focused::after {
      content: '';
      position: absolute; inset: 0;
      border-radius: var(--radius-md);
      box-shadow: 0 0 0 3px rgba(46,125,50,0.12);
      pointer-events: none;
    }
    .eq-sc-card { transition: all 0.2s ease; }
    .eq-checkbox { transition: all 0.2s ease; }
  `;
  document.head.appendChild(focusStyle);

  // ===== PHONE FORMATTER =====
  const phoneEl = document.getElementById('eq-phone');
  if (phoneEl) {
    phoneEl.addEventListener('input', () => {
      phoneEl.value = phoneEl.value.replace(/[^\d+\s\-()]/g, '');
    });
  }

  // Initial step UI
  updateStepUI();

  console.log('%c🚀 GKCI Enquiry Page', 'color:#5CB85C;font-size:16px;font-weight:bold;');
});