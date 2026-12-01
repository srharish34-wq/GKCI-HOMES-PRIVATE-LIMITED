/* ============================================
   GKCI HOMES — enquiry.js
   3 service enquiry forms -> WhatsApp
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  const WHATSAPP_NUMBER = '919841308772';   // country code + number, no + or spaces

  // ===== HEADER / BACK TO TOP =====
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    if (header) header.classList.toggle('scrolled', window.scrollY > 60);
    document.getElementById('backToTop')?.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  document.getElementById('backToTop')?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  // ===== HAMBURGER =====
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  hamburger?.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // ===== PANEL SWITCHING =====
  const chooser = document.getElementById('eqChoose');
  const success = document.getElementById('eqSuccess');
  const forms = {
    'construction':  document.getElementById('form-construction'),
    'interior':      document.getElementById('form-interior'),
    'joint-venture': document.getElementById('form-joint-venture')
  };
  const rightPane = document.querySelector('.eq-hero-right');

  function hideAll() {
    chooser.classList.remove('active');
    success.classList.remove('show');
    Object.values(forms).forEach(f => f.classList.remove('active'));
  }
  function showForm(key) {
    if (!forms[key]) return;
    hideAll();
    forms[key].classList.add('active');
    updateConditionals(forms[key]);
    rightPane?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function showChooser() {
    hideAll();
    chooser.classList.add('active');
    rightPane?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('.eq-choose-card').forEach(card => {
    card.addEventListener('click', () => showForm(card.dataset.service));
  });
  document.querySelectorAll('[data-eq-back]').forEach(btn => btn.addEventListener('click', showChooser));

  // Open a form directly from a link, e.g. enquiry.html?service=interior
  const preset = new URLSearchParams(window.location.search).get('service');
  if (preset && forms[preset]) showForm(preset);

  // ===== CONDITIONAL FIELDS (data-when="radioName=value") =====
  function updateConditionals(form) {
    form.querySelectorAll('.eq-cond').forEach(el => {
      const [name, values] = el.dataset.when.split('=');
      const checked = form.querySelector(`input[name="${name}"]:checked`);
      const show = !!checked && values.split('|').includes(checked.value);
      el.hidden = !show;
      if (!show) el.querySelectorAll('.eq-error').forEach(e => e.classList.remove('show'));
    });
  }
  Object.values(forms).forEach(form => {
    form.addEventListener('change', () => updateConditionals(form));
    updateConditionals(form);
  });

  // ===== VALIDATION =====
  function isValid(el) {
    if (el.hasAttribute('data-req-group')) return !!el.querySelector('input:checked');
    const v = el.value.trim();
    if (el.dataset.req === 'phone') return v.replace(/\D/g, '').length >= 10;
    if (el.hasAttribute('data-email')) return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
    return v.length > 0;
  }
  function setError(el, ok) {
    const field = el.closest('.eq-field');
    field?.classList.toggle('has-error', !ok);
    field?.querySelector('.eq-error')?.classList.toggle('show', !ok);
  }
  function validateForm(form) {
    let allOk = true, firstBad = null;
    form.querySelectorAll('[data-req], [data-email]').forEach(el => {
      if (el.closest('.eq-cond[hidden]')) return;
      const ok = isValid(el);
      setError(el, ok);
      if (!ok) { allOk = false; firstBad = firstBad || el; }
    });
    if (firstBad) firstBad.closest('.eq-field')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return allOk;
  }

  // live validation
  document.querySelectorAll('.eq-form').forEach(form => {
    form.querySelectorAll('[data-req], [data-email]').forEach(el => {
      const evt = el.hasAttribute('data-req-group') ? 'change' : 'blur';
      el.addEventListener(evt, () => setError(el, isValid(el)));
      el.addEventListener('input', () => {
        if (el.closest('.eq-field')?.classList.contains('has-error')) setError(el, isValid(el));
      });
      el.addEventListener('change', () => {
        if (el.closest('.eq-field')?.classList.contains('has-error')) setError(el, isValid(el));
      });
    });
    // phone: allow digits, +, spaces, dashes, brackets
    form.querySelectorAll('input[type="tel"]').forEach(p => {
      p.addEventListener('input', () => { p.value = p.value.replace(/[^\d+\s\-()]/g, ''); });
    });
  });

  // ===== BUILD WHATSAPP MESSAGE =====
  function buildMessage(form, ref) {
    const lines = [`*New Website Enquiry — ${form.dataset.title}*`, `Ref: ${ref}`, ''];

    form.querySelectorAll('.eq-field').forEach(field => {
      if (field.closest('.eq-cond[hidden]')) return;
      const label = field.querySelector('label')?.textContent.replace('*', '').replace(/\(.*?\)/g, '').trim();
      if (!label) return;

      let value = '';
      const radios = field.querySelectorAll('input[type="radio"]');
      const checks = field.querySelectorAll('input[type="checkbox"]');

      if (radios.length) {
        const r = field.querySelector('input[type="radio"]:checked');
        value = r ? r.parentElement.textContent.trim() : '';
      } else if (checks.length) {
        value = [...field.querySelectorAll('input[type="checkbox"]:checked')].map(c => c.value).join(', ');
      } else {
        const ctl = field.querySelector('input, select, textarea');
        value = ctl ? ctl.value.trim() : '';
      }
      if (value) lines.push(`*${label}:* ${value}`);
    });

    lines.push('', '_Sent from the GKCI Homes website enquiry form_');
    return lines.join('\n');
  }

  // ===== SUBMIT =====
  Object.values(forms).forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateForm(form)) return;

      const ref = 'GKCI-' + Date.now().toString(36).toUpperCase().slice(-6);
      const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildMessage(form, ref))}`;

      // open WhatsApp (must happen directly inside the click handler)
      window.open(url, '_blank');

      document.getElementById('eqRefNum').textContent = ref;
      document.getElementById('eqWaAgain').href = url;
      hideAll();
      success.classList.add('show');
      rightPane?.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // ===== SCROLL PROGRESS BAR =====
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#2E7D32,#76C442);z-index:9999;width:0;pointer-events:none;transition:width .1s;';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    bar.style.width = Math.min((window.scrollY / max) * 100, 100) + '%';
  }, { passive: true });

  // ===== FLOATING BUTTONS ENTRANCE =====
  setTimeout(() => {
    const fb = document.getElementById('floatingButtons');
    if (!fb) return;
    Object.assign(fb.style, { opacity: '0', transform: 'translateX(60px)', transition: 'opacity .6s ease, transform .6s ease' });
    requestAnimationFrame(() => requestAnimationFrame(() => { fb.style.opacity = '1'; fb.style.transform = 'translateX(0)'; }));
  }, 800);

  // ===== HERO STATS COUNTER =====
  const statNums = document.querySelectorAll('.eq-hs-num');
  const targets = [100, 14, 500];
  if (statNums[0]) {
    const obs = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      statNums.forEach((el, i) => {
        const start = performance.now(), dur = 1800;
        (function tick(now) {
          const p = Math.min((now - start) / dur, 1);
          el.textContent = Math.floor((1 - Math.pow(1 - p, 3)) * targets[i]) + '+';
          if (p < 1) requestAnimationFrame(tick);
        })(start);
      });
      obs.disconnect();
    }, { threshold: 0.5 });
    obs.observe(statNums[0]);
  }
});
