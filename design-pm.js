/* ============================================
   GKCI HOMES — design-pm.js
   Design & Project Management Page Scripts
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

  // ===== STAT COUNTER ANIMATION =====
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animateCount(e.target); counterObs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.dp-stat-num[data-target]')
    .forEach(el => counterObs.observe(el));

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

  // ===== PROJECT DASHBOARD PROGRESS BARS ANIMATION =====
  const dashObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        animateBars();
        dashObs.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  const dashboard = document.querySelector('.dp-blueprint-card');
  if (dashboard) dashObs.observe(dashboard);

  function animateBars() {
    document.querySelectorAll('.dp-bp-fill').forEach(fill => {
      const targetW = fill.style.width;
      fill.style.width = '0%';
      setTimeout(() => { fill.style.width = targetW; }, 300);
    });
  }

  // ===== FAQ ACCORDION =====//

  // ===== SMOOTH ANCHOR SCROLL (for quick-links + footer links) =====
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - 88,
          behavior: 'smooth'
        });
      }
    });
  });

  // ===== STICKY SIDE NAV =====
  buildSideNav();

  function buildSideNav() {
    const sections = [
      { id: 'dp-architectural', label: '🏛️ Architecture' },
      { id: 'dp-design',        label: '🖥️ 2D & 3D' },
      { id: 'dp-structural',    label: '⚙️ Structural' },
      { id: 'dp-estimation',    label: '💰 Estimation' },
      { id: 'dp-turnkey',       label: '🔑 Turnkey' },
      { id: 'dp-supervision',   label: '🔍 Supervision' },
    ];

    const nav = document.createElement('nav');
    nav.className = 'cs-side-nav';
    nav.setAttribute('aria-label', 'Section navigation');

    sections.forEach(({ id, label }) => {
      const item = document.createElement('div');
      item.className = 'csn-item';
      item.innerHTML = `<div class="csn-dot"></div><span class="csn-label">${label}</span>`;
      item.dataset.target = id;
      item.addEventListener('click', () => {
        const el = document.getElementById(id);
        if (el) window.scrollTo({
          top: el.getBoundingClientRect().top + window.scrollY - 88,
          behavior: 'smooth'
        });
      });
      nav.appendChild(item);
    });

    document.body.appendChild(nav);

    // Active highlight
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

  // ===== SERVICE ROW ENTRANCE ANIMATION =====
  const rowObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        rowObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.dp-service-row').forEach((row, i) => {
    row.style.cssText = `
      opacity: 0;
      transform: translateY(32px);
      transition: opacity 0.65s ease ${i * 0.08}s, transform 0.65s ease ${i * 0.08}s;
    `;
    rowObs.observe(row);
  });

  // ===== VENDOR CARD STAGGER =====
  const vcardObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.dp-vc-card').forEach((c, i) => {
          setTimeout(() => {
            c.style.opacity = '1';
            c.style.transform = 'translateY(0)';
          }, i * 100);
        });
        vcardObs.disconnect();
      }
    });
  }, { threshold: 0.1 });

  const vcGrid = document.querySelector('.dp-vendor-cats');
  if (vcGrid) {
    document.querySelectorAll('.dp-vc-card').forEach(c => {
      c.style.cssText = 'opacity:0;transform:translateY(28px);transition:opacity 0.55s ease,transform 0.55s ease,border-color 0.3s,box-shadow 0.3s;';
    });
    vcardObs.observe(vcGrid);
  }

  // ===== PARTNER CARDS STAGGER =====
  const ptObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.dp-pt-card').forEach((c, i) => {
          setTimeout(() => {
            c.style.opacity = '1';
            c.style.transform = 'translateY(0)';
          }, i * 80);
        });
        ptObs.disconnect();
      }
    });
  }, { threshold: 0.1 });

  const ptGrid = document.querySelector('.dp-partner-types');
  if (ptGrid) {
    document.querySelectorAll('.dp-pt-card').forEach(c => {
      c.style.cssText = 'opacity:0;transform:translateY(24px);transition:opacity 0.5s ease,transform 0.5s ease,border-color 0.3s,box-shadow 0.3s;';
    });
    ptObs.observe(ptGrid);
  }

  // ===== VETTING STEPS STAGGER =====
  const vvObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.dp-vv-step').forEach((s, i) => {
          setTimeout(() => {
            s.style.opacity = '1';
            s.style.transform = 'translateY(0)';
          }, i * 120);
        });
        vvObs.disconnect();
      }
    });
  }, { threshold: 0.15 });

  const vvSteps = document.querySelector('.dp-vv-steps');
  if (vvSteps) {
    document.querySelectorAll('.dp-vv-step').forEach(s => {
      s.style.cssText = 'opacity:0;transform:translateY(20px);transition:opacity 0.5s ease,transform 0.5s ease,border-color 0.3s,background 0.3s;';
    });
    vvObs.observe(vvSteps);
  }

  // ===== TURNKEY FLOW STAGGER =====
  const tkObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.dp-tk-step').forEach((s, i) => {
          setTimeout(() => {
            s.style.opacity = '1';
            s.style.transform = 'translateX(0)';
          }, i * 100);
        });
        tkObs.disconnect();
      }
    });
  }, { threshold: 0.2 });

  const tkFlow = document.querySelector('.dp-turnkey-flow');
  if (tkFlow) {
    document.querySelectorAll('.dp-tk-step').forEach(s => {
      s.style.cssText = 'opacity:0;transform:translateX(-20px);transition:opacity 0.45s ease,transform 0.45s ease,border-color 0.3s,background 0.3s;';
    });
    tkObs.observe(tkFlow);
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
  const heroImg = document.querySelector('.dp-hero-img');
  window.addEventListener('scroll', () => {
    if (heroImg && window.scrollY < window.innerHeight) {
      heroImg.style.transform = `scale(1.05) translateY(${window.scrollY * 0.18}px)`;
    }
  }, { passive: true });

  // ===== BLUEPRINT GRID PARALLAX =====
  const bpGrid = document.querySelector('.dp-blueprint-grid');
  window.addEventListener('scroll', () => {
    if (bpGrid && window.scrollY < window.innerHeight) {
      bpGrid.style.transform = `translateY(${window.scrollY * 0.05}px)`;
    }
  }, { passive: true });

  // ===== QUICK LINKS ACTIVE STATE ON SCROLL =====
  const serviceIds = ['dp-architectural','dp-design','dp-structural','dp-estimation','dp-turnkey','dp-supervision'];
  const qlObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        document.querySelectorAll('.dp-ql-item').forEach(ql => {
          const href = ql.getAttribute('href');
          ql.classList.toggle('active-ql', href === '#' + entry.target.id);
        });
      }
    });
  }, { threshold: 0.4 });

  serviceIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) qlObs.observe(el);
  });

  // Add active quick link style
  const qlStyle = document.createElement('style');
  qlStyle.textContent = `.dp-ql-item.active-ql{background:rgba(92,184,92,0.15);border-color:var(--green-accent);color:var(--green-accent);}`;
  document.head.appendChild(qlStyle);

  console.log('%c📐 GKCI Design & Project Management', 'color:#5CB85C;font-size:16px;font-weight:bold;');
});