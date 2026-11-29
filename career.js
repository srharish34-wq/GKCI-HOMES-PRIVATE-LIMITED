/* ============================================
   GKCI HOMES — career.js
   Career Page Scripts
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

  // ===== JOB CARDS STAGGER ENTRANCE =====
  const jobCards = document.querySelectorAll('.cr-job-card');

  const jobObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        jobCards.forEach((c, i) => {
          if (c.style.display !== 'none') {
            setTimeout(() => {
              c.style.opacity = '1';
              c.style.transform = 'translateY(0)';
            }, i * 80);
          }
        });
        jobObs.disconnect();
      }
    });
  }, { threshold: 0.08 });

  jobCards.forEach((card, i) => {
    card.style.cssText = `
      opacity: 0;
      transform: translateY(28px);
      transition: opacity 0.55s ease ${i * 0.05}s,
                  transform 0.55s ease ${i * 0.05}s,
                  border-color 0.3s ease,
                  box-shadow 0.3s ease;
    `;
  });

  const jobsGrid = document.getElementById('crJobsGrid');
  if (jobsGrid) jobObs.observe(jobsGrid);

  // ===== DEPARTMENT FILTER =====
  const deptBtns  = document.querySelectorAll('.cr-dept-btn');
  const noJobsEl  = document.getElementById('crNoJobs');

  deptBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      deptBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const dept = btn.dataset.dept;
      let visible = 0;

      jobCards.forEach(card => {
        const match = dept === 'all' || card.dataset.dept === dept;
        card.style.display = match ? '' : 'none';
        if (match) {
          visible++;
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          }, visible * 80);
        }
      });

      noJobsEl?.classList.toggle('show', visible === 0);
    });
  });

  // ===== "APPLY FOR THIS ROLE" BUTTON — prefill form =====
  document.querySelectorAll('.cr-apply-job-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const role      = btn.dataset.role;
      const roleSelect = document.getElementById('cr-af-role');
      const applySection = document.getElementById('cr-apply');

      // Prefill the select
      if (roleSelect) {
        for (let i = 0; i < roleSelect.options.length; i++) {
          if (roleSelect.options[i].text === role) {
            roleSelect.selectedIndex = i;
            break;
          }
        }
      }

      // Smooth scroll to apply form
      if (applySection) {
        window.scrollTo({
          top: applySection.getBoundingClientRect().top + window.scrollY - 88,
          behavior: 'smooth'
        });
      }

      // Highlight the select briefly
      if (roleSelect) {
        roleSelect.style.transition = 'border-color 0.3s';
        roleSelect.style.borderColor = 'var(--green-accent)';
        setTimeout(() => { roleSelect.style.borderColor = ''; }, 2000);
      }
    });
  });

  // ===== APPLICATION FORM VALIDATION =====
  const applyForm  = document.getElementById('crApplyForm');
  const submitBtn  = document.getElementById('crSubmitBtn');
  const successMsg = document.getElementById('crSuccess');

  if (!applyForm) return;

  const applyFields = {
    'cr-af-name':  { errId: 'cr-err-name',  validate: v => v.trim().length >= 2 },
    'cr-af-phone': { errId: 'cr-err-phone', validate: v => /^[+\d\s\-()]{8,15}$/.test(v.trim()) },
    'cr-af-email': { errId: 'cr-err-email', validate: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) },
    'cr-af-role':  { errId: 'cr-err-role',  validate: v => !!v },
    'cr-af-cover': { errId: 'cr-err-cover', validate: v => v.trim().length >= 20 },
  };

  Object.entries(applyFields).forEach(([id, cfg]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur',  () => validateApplyField(id, cfg));
    el.addEventListener('input', () => {
      if (el.closest('.cr-af-field')?.classList.contains('has-error') ||
          el.closest('.ct-field')?.classList.contains('has-error')) {
        validateApplyField(id, cfg);
      }
    });
  });

  function validateApplyField(id, cfg) {
    const el    = document.getElementById(id);
    const errEl = document.getElementById(cfg.errId);
    const field = el?.closest('.cr-af-field') || el?.closest('.ct-field');
    if (!el || !field) return true;
    const valid = cfg.validate(el.value);
    field.classList.toggle('has-error', !valid);
    errEl?.classList.toggle('show', !valid);
    return valid;
  }

  function validateAllApply() {
    let allValid = true;
    Object.entries(applyFields).forEach(([id, cfg]) => {
      if (!validateApplyField(id, cfg)) allValid = false;
    });
    return allValid;
  }

  applyForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!validateAllApply()) return;

    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1800));

    submitBtn.classList.remove('loading');
    submitBtn.style.display = 'none';
    successMsg.classList.add('show');
    applyForm.reset();
    successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  // ===== SMOOTH ANCHOR SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - 88,
          behavior: 'smooth'
        });
      }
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

  // ===== HERO PARALLAX =====
  const heroImg = document.querySelector('.cr-hero-img');
  window.addEventListener('scroll', () => {
    if (heroImg && window.scrollY < window.innerHeight) {
      heroImg.style.transform = `scale(1.05) translateY(${window.scrollY * 0.18}px)`;
    }
  }, { passive: true });

  // ===== JOB CARD SKILL TAG ANIMATION =====
  jobCards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.querySelectorAll('.cr-job-skills span').forEach((tag, i) => {
        tag.style.transitionDelay = `${i * 0.04}s`;
        tag.style.transform = 'translateY(-2px)';
      });
    });
    card.addEventListener('mouseleave', () => {
      card.querySelectorAll('.cr-job-skills span').forEach(tag => {
        tag.style.transform = '';
        tag.style.transitionDelay = '';
      });
    });
  });

  // Add skill tag transition
  const skillStyle = document.createElement('style');
  skillStyle.textContent = `.cr-job-skills span { transition: transform 0.2s ease, background 0.2s ease; }`;
  document.head.appendChild(skillStyle);

  console.log('%c👷 GKCI Career Page', 'color:#5CB85C;font-size:16px;font-weight:bold;');
});