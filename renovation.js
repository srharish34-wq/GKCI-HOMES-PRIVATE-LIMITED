/* ============================================
   GKCI HOMES — renovation.js
   Renovation & Remodeling Page Scripts
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ===== HEADER SCROLL =====
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header && (window.scrollY > 60
      ? header.classList.add('scrolled')
      : header.classList.remove('scrolled'));
    const btt = document.getElementById('backToTop');
    btt && btt.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  document.getElementById('backToTop')?.addEventListener('click', () =>
    window.scrollTo({ top: 0, behavior: 'smooth' }));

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
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        revealObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right')
    .forEach(el => revealObs.observe(el));

  // ===== COUNTER ANIMATION =====
  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { animateCount(e.target); counterObs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.rr-stat-num[data-target]').forEach(el => counterObs.observe(el));

  function animateCount(el) {
    const target = parseInt(el.dataset.target, 10);
    const dur = 2000;
    const start = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    (function tick(now) {
      const p = Math.min((now - start) / dur, 1);
      el.textContent = Math.floor(ease(p) * target);
      if (p < 1) requestAnimationFrame(tick);
      else el.textContent = target;
    })(start);
  }

  // ===== FAQ ACCORDION =====

  // ===== SMOOTH ANCHOR SCROLL =====
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - 85,
          behavior: 'smooth'
        });
      }
    });
  });

  // ===== BEFORE/AFTER HOVER INTERACTION =====
  // Adds a subtle slide animation to the divider line on hover
  document.querySelectorAll('.rr-ba-card').forEach(card => {
    const divider = card.querySelector('.ba-divider-line');
    if (!divider) return;
    card.addEventListener('mouseenter', () => {
      divider.style.background = 'linear-gradient(to bottom, transparent, #76C442, transparent)';
      divider.style.boxShadow = '0 0 8px rgba(118,196,66,0.5)';
    });
    card.addEventListener('mouseleave', () => {
      divider.style.background = '';
      divider.style.boxShadow = '';
    });
  });

  // ===== PROCESS STEP SEQUENTIAL HIGHLIGHT =====
  const procSteps = document.querySelectorAll('.rr-proc-step');
  if (procSteps.length) {
    const procObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // Stagger each step with a small delay
          procSteps.forEach((step, i) => {
            setTimeout(() => {
              step.style.opacity = '1';
              step.style.transform = 'translateY(0)';
            }, i * 120);
          });
          procObs.disconnect();
        }
      });
    }, { threshold: 0.2 });

    // Set initial state
    procSteps.forEach(step => {
      step.style.opacity = '0';
      step.style.transform = 'translateY(24px)';
      step.style.transition = 'opacity 0.5s ease, transform 0.5s ease, box-shadow 0.3s ease, border-color 0.3s ease';
    });

    if (procSteps[0]) procObs.observe(procSteps[0].closest('.rr-process') || procSteps[0]);
  }

  // ===== SCROLL PROGRESS BAR =====
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#2E7D32,#76C442);z-index:9999;width:0;transition:width 0.1s;pointer-events:none;';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
    bar.style.width = Math.min(pct, 100) + '%';
  }, { passive: true });

  // ===== FLOATING BUTTONS ENTRANCE =====
  setTimeout(() => {
    const fb = document.getElementById('floatingButtons');
    if (fb) {
      fb.style.cssText = 'opacity:0;transform:translateX(60px);transition:opacity 0.6s ease,transform 0.6s ease;';
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fb.style.opacity = '1';
        fb.style.transform = 'translateX(0)';
      }));
    }
  }, 1200);

  // ===== HERO PARALLAX =====
  const heroImg = document.querySelector('.rr-hero-img');
  window.addEventListener('scroll', () => {
    if (heroImg && window.scrollY < window.innerHeight) {
      heroImg.style.transform = `scale(1.05) translateY(${window.scrollY * 0.18}px)`;
    }
  }, { passive: true });

  // ===== RESTORATION CARD STAGGER =====
  const restCards = document.querySelectorAll('.rr-rest-card');
  const restObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        restCards.forEach((c, i) => {
          setTimeout(() => {
            c.style.opacity = '1';
            c.style.transform = 'translateY(0)';
          }, i * 80);
        });
        restObs.disconnect();
      }
    });
  }, { threshold: 0.1 });

  restCards.forEach(c => {
    c.style.opacity = '0';
    c.style.transform = 'translateY(28px)';
    c.style.transition = 'opacity 0.55s ease, transform 0.55s ease, border-color 0.3s, box-shadow 0.3s';
  });
  if (restCards[0]) restObs.observe(document.querySelector('#rr-restoration') || restCards[0]);

  // ===== STICKY SECTION NAV =====
  buildSectionNav();
  function buildSectionNav() {
    const sections = [
      { id: 'rr-residential',  label: '🏠 Residential' },
      { id: 'rr-commercial',   label: '🏢 Commercial' },
      { id: 'rr-restoration',  label: '🔧 Restoration' },
    ];
    const nav = document.createElement('nav');
    nav.className = 'cs-side-nav';
    nav.setAttribute('aria-label', 'Section navigation');

    sections.forEach(({ id, label }) => {
      const item = document.createElement('div');
      item.className = 'csn-item';
      item.innerHTML = `<div class="csn-dot"></div><span class="csn-label">${label}</span>`;
      item.addEventListener('click', () => {
        const el = document.getElementById(id);
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 85, behavior: 'smooth' });
      });
      item.dataset.target = id;
      nav.appendChild(item);
    });
    document.body.appendChild(nav);

    const sectionEls = sections.map(s => document.getElementById(s.id)).filter(Boolean);
    const sObs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          nav.querySelectorAll('.csn-item').forEach(item => {
            item.classList.toggle('active', item.dataset.target === entry.target.id);
          });
        }
      });
    }, { threshold: 0.3 });
    sectionEls.forEach(el => sObs.observe(el));
  }

  console.log('%c🔨 GKCI Renovation & Remodeling', 'color:#5CB85C;font-size:16px;font-weight:bold;');
});

