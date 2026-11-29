/* ============================================
   GKCI HOMES — completed.js
   Completed Projects Page Scripts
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

  // ===== HERO STAT COUNTER ANIMATION =====
  const counterObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { animateCount(e.target); counterObs.unobserve(e.target); }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('.cp-hs-num[data-target]')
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

  // ===== CARD REVEAL =====
  const cards = document.querySelectorAll('.cp-card');

  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger cards inside viewport
        const visibleCards = [...cards].filter(c => c.style.display !== 'none');
        const idx = visibleCards.indexOf(entry.target);
        setTimeout(() => entry.target.classList.add('visible'), idx * 70);
        revealObs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08 });

  cards.forEach((card, i) => {
    card.style.transition = `opacity 0.55s ease ${i * 0.05}s, transform 0.55s ease ${i * 0.05}s, box-shadow 0.35s, border-color 0.35s`;
    revealObs.observe(card);
  });

  // ===== FILTER =====
  const filterBtns = document.querySelectorAll('.cp-filter-btn');
  const countEl    = document.getElementById('cpVisibleCount');
  const emptyEl    = document.getElementById('cpEmpty');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active button
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const cat = btn.dataset.filter;
      let visible = 0;

      cards.forEach(card => {
        const match = cat === 'all' || card.dataset.category === cat;
        if (match) {
          card.style.display = '';
          // Re-animate
          card.classList.remove('visible');
          visible++;
          setTimeout(() => card.classList.add('visible'), 60 * visible);
        } else {
          card.style.display = 'none';
          card.classList.remove('visible');
        }
      });

      if (countEl) countEl.textContent = visible;
      if (emptyEl) emptyEl.classList.toggle('show', visible === 0);
    });
  });

  // ===== LIGHTBOX =====
  const lightbox   = document.getElementById('cpLightbox');
  const lbBackdrop = document.getElementById('cpLbBackdrop');
  const lbImg      = document.getElementById('cpLbImg');
  const lbTitle    = document.getElementById('cpLbTitle');
  const lbSub      = document.getElementById('cpLbSub');
  const lbMeta     = document.getElementById('cpLbMeta');
  const lbClose    = document.getElementById('cpLbClose');
  const lbPrev     = document.getElementById('cpLbPrev');
  const lbNext     = document.getElementById('cpLbNext');

  let currentIdx = 0;

  const getVisibleCards = () => [...cards].filter(c => c.style.display !== 'none');

  function openLightbox(idx) {
    const visible = getVisibleCards();
    currentIdx = Math.max(0, Math.min(idx, visible.length - 1));
    const card  = visible[currentIdx];

    // Animate image swap
    lbImg.style.opacity = '0';
    setTimeout(() => {
      lbImg.src         = card.dataset.img;
      lbImg.alt         = card.dataset.title;
      lbTitle.textContent = card.dataset.title;
      lbSub.textContent   = card.dataset.location;
      lbMeta.textContent  = card.dataset.year + ' · ' + (card.dataset.category.charAt(0).toUpperCase() + card.dataset.category.slice(1));
      lbImg.style.opacity = '1';
    }, 150);

    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Update nav buttons
    lbPrev.style.opacity = currentIdx === 0 ? '0.3' : '1';
    lbNext.style.opacity = currentIdx >= visible.length - 1 ? '0.3' : '1';
  }

  function closeLightbox() {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  // Open on card image click
  cards.forEach(card => {
    card.querySelector('.cp-card-img')?.addEventListener('click', () => {
      const visible = getVisibleCards();
      const idx = visible.indexOf(card);
      if (idx >= 0) openLightbox(idx);
    });
  });

  // Controls
  lbClose?.addEventListener('click', closeLightbox);
  lbBackdrop?.addEventListener('click', closeLightbox);
  lbPrev?.addEventListener('click', () => openLightbox(currentIdx - 1));
  lbNext?.addEventListener('click', () => openLightbox(currentIdx + 1));

  // Keyboard nav
  document.addEventListener('keydown', e => {
    if (!lightbox?.classList.contains('open')) return;
    if (e.key === 'Escape')      closeLightbox();
    if (e.key === 'ArrowLeft')   openLightbox(currentIdx - 1);
    if (e.key === 'ArrowRight')  openLightbox(currentIdx + 1);
  });

  // Swipe support for lightbox
  let touchStartX = 0;
  lightbox?.addEventListener('touchstart', e => {
    touchStartX = e.touches[0].clientX;
  }, { passive: true });
  lightbox?.addEventListener('touchend', e => {
    const diff = touchStartX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      diff > 0 ? openLightbox(currentIdx + 1) : openLightbox(currentIdx - 1);
    }
  });

  // Smooth image transition in lightbox
  if (lbImg) {
    lbImg.style.transition = 'opacity 0.2s ease';
  }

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
        opacity: '0',
        transform: 'translateX(60px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease'
      });
      requestAnimationFrame(() => requestAnimationFrame(() => {
        fb.style.opacity = '1';
        fb.style.transform = 'translateX(0)';
      }));
    }
  }, 800);

  // ===== HERO PARALLAX =====
  const heroImg = document.querySelector('.cp-hero-img');
  window.addEventListener('scroll', () => {
    if (heroImg && window.scrollY < window.innerHeight) {
      heroImg.style.transform = `scale(1.05) translateY(${window.scrollY * 0.18}px)`;
    }
  }, { passive: true });

  // ===== CARD TILT ON HOVER (desktop) =====
  if (window.innerWidth > 768) {
    cards.forEach(card => {
      card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top)  / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${-y * 5}deg) rotateY(${x * 5}deg) translateY(-8px)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  console.log('%c✅ GKCI Completed Projects', 'color:#5CB85C;font-size:16px;font-weight:bold;');
});