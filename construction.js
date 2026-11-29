/* ============================================
   GKCI HOMES — construction.js
   Construction Services Page Scripts
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ===== HEADER SCROLL (reuse from script.js) =====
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

  // ===== SCROLL REVEAL =====
  const revealObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right')
    .forEach(el => revealObs.observe(el));

  // ===== COUNTER ANIMATION =====
  const counters = document.querySelectorAll('.cs-stat-num[data-target]');
  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) { animateCount(e.target); counterObs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });
  counters.forEach(el => counterObs.observe(el));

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
//   document.querySelectorAll('.faq-item').forEach(item => {
//     item.querySelector('.faq-q')?.addEventListener('click', () => {
//       const isOpen = item.classList.contains('open');
//       document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
//       if (!isOpen) item.classList.add('open');
//     });
//   });

  // ===== STICKY SIDE NAV =====
  buildSideNav();

  function buildSideNav() {
    const sections = [
      { id: 'residential',    label: '🏠 Residential' },
      { id: 'commercial',     label: '🏢 Commercial' },
      { id: 'industrial',     label: '🏭 Industrial' },
      { id: 'infrastructure', label: '🏗️ Infrastructure' },
    ];

    const nav = document.createElement('nav');
    nav.className = 'cs-side-nav';
    nav.setAttribute('aria-label', 'Section navigation');

    sections.forEach(({ id, label }) => {
      const item = document.createElement('div');
      item.className = 'csn-item';
      item.innerHTML = `<div class="csn-dot"></div><span class="csn-label">${label}</span>`;
      item.addEventListener('click', () => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      item.dataset.target = id;
      nav.appendChild(item);
    });

    document.body.appendChild(nav);

    // Highlight active section
    const sectionEls = sections.map(s => document.getElementById(s.id)).filter(Boolean);
    const sectionObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          nav.querySelectorAll('.csn-item').forEach(item => {
            item.classList.toggle('active', item.dataset.target === entry.target.id);
          });
        }
      });
    }, { threshold: 0.35 });
    sectionEls.forEach(el => sectionObs.observe(el));
  }

  // ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = document.querySelector(a.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80; // header height
        window.scrollTo({
          top: target.getBoundingClientRect().top + window.scrollY - offset,
          behavior: 'smooth'
        });
      }
    });
  });

  // ===== SERVICE BLOCK ENTRANCE ANIMATION =====
  const blockObs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.opacity = '1';
        entry.target.style.transform = 'translateY(0)';
        blockObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  document.querySelectorAll('.cs-service-block').forEach((block, i) => {
    block.style.opacity = '0';
    block.style.transform = 'translateY(30px)';
    block.style.transition = `opacity 0.6s ease ${i * 0.1}s, transform 0.6s ease ${i * 0.1}s`;
    blockObs.observe(block);
  });

  // ===== CSS ITEM HOVER STAGGER =====
  document.querySelectorAll('.csb-sub-services').forEach(grid => {
    grid.querySelectorAll('.css-item').forEach((item, i) => {
      item.style.transitionDelay = `${i * 0.04}s`;
    });
  });

  // ===== SCROLL PROGRESS BAR =====
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:linear-gradient(90deg,#2E7D32,#76C442);z-index:9999;width:0;transition:width 0.1s;';
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const pct = window.scrollY / (document.documentElement.scrollHeight - window.innerHeight) * 100;
    bar.style.width = pct + '%';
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

  // ===== IMAGE PARALLAX ON SCROLL =====
  const heroImg = document.querySelector('.cs-hero-img');
  window.addEventListener('scroll', () => {
    if (heroImg && window.scrollY < window.innerHeight) {
      heroImg.style.transform = `scale(1.05) translateY(${window.scrollY * 0.2}px)`;
    }
  }, { passive: true });

  console.log('%c🏗️ GKCI Construction Services', 'color:#5CB85C;font-size:16px;font-weight:bold;');
});