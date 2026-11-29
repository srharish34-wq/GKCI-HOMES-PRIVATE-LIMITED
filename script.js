/* ============================================
   GKCI HOMES PRIVATE LIMITED — script.js
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ===== PRELOADER =====
  const preloader = document.getElementById('preloader');
  if (preloader) {
    window.addEventListener('load', () => {
      setTimeout(() => {
        preloader.classList.add('hidden');
        document.body.style.overflow = '';
        // Trigger hero animations after preloader
        document.querySelectorAll('.hero .reveal-up, .hero .reveal-left, .hero .reveal-right').forEach((el, i) => {
          setTimeout(() => el.classList.add('visible'), i * 180);
        });
      }, 2200);
    });
    document.body.style.overflow = 'hidden';
  }

  // ===== HEADER SCROLL =====
  const header = document.getElementById('header');
  let lastScroll = 0;
  const onScroll = () => {
    const scrollY = window.scrollY;
    if (header) {
      if (scrollY > 60) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }
    // Back to top
    const btt = document.getElementById('backToTop');
    if (btt) {
      btt.classList.toggle('visible', scrollY > 400);
    }
    lastScroll = scrollY;
  };
  window.addEventListener('scroll', onScroll, { passive: true });

  // ===== BACK TO TOP =====
  const btt = document.getElementById('backToTop');
  if (btt) {
    btt.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ===== HAMBURGER MENU =====
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navLinks.classList.toggle('open');
      document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
    });
    // Close on link click
    navLinks.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
    // Close on outside click
    document.addEventListener('click', (e) => {
      if (navLinks.classList.contains('open') && !hamburger.contains(e.target) && !navLinks.contains(e.target)) {
        hamburger.classList.remove('active');
        navLinks.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  // ===== HERO PARTICLES =====
  const particlesContainer = document.getElementById('particles');
  if (particlesContainer) {
    const particleCount = window.innerWidth < 768 ? 12 : 25;
    for (let i = 0; i < particleCount; i++) {
      const p = document.createElement('div');
      p.classList.add('particle');
      const size = Math.random() * 8 + 3;
      p.style.cssText = `
        width: ${size}px;
        height: ${size}px;
        left: ${Math.random() * 100}%;
        bottom: -20px;
        animation-duration: ${Math.random() * 12 + 8}s;
        animation-delay: ${Math.random() * 8}s;
        opacity: ${Math.random() * 0.4 + 0.1};
      `;
      particlesContainer.appendChild(p);
    }
  }

  // ===== SCROLL REVEAL =====
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right').forEach(el => {
    // Skip hero elements (they animate after preloader)
    if (!el.closest('.hero')) {
      revealObserver.observe(el);
    }
  });

  // ===== COUNTER ANIMATION =====
  const statNums = document.querySelectorAll('.stat-num[data-target]');
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => counterObserver.observe(el));

  function animateCounter(el) {
    const target = parseInt(el.dataset.target, 10);
    const duration = 2200;
    const start = performance.now();
    const easeOut = t => 1 - Math.pow(1 - t, 3);

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.floor(easeOut(progress) * target);
      el.textContent = formatNum(current);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = formatNum(target);
    }
    requestAnimationFrame(step);
  }

  function formatNum(n) {
    if (n >= 1000) return (n / 1000).toFixed(0) + ',000';
    return n.toString();
  }

  // ===== TESTIMONIALS SLIDER =====
  const track = document.getElementById('testimonialTrack');
  const dotsContainer = document.getElementById('testiDots');
  const prevBtn = document.getElementById('testiPrev');
  const nextBtn = document.getElementById('testiNext');

  if (track && dotsContainer) {
    const cards = track.querySelectorAll('.testimonial-card');
    let current = 0;
    let autoSlide;
    const visibleCount = () => window.innerWidth < 600 ? 1 : window.innerWidth < 1000 ? 2 : 3;

    // Create dots
    cards.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.classList.add('testi-dot');
      dot.setAttribute('aria-label', `Go to testimonial ${i + 1}`);
      if (i === 0) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    });

    const updateDots = () => {
      dotsContainer.querySelectorAll('.testi-dot').forEach((d, i) => {
        d.classList.toggle('active', i === current);
      });
    };

    const getCardWidth = () => {
      if (cards.length === 0) return 0;
      const card = cards[0];
      return card.offsetWidth + 24; // gap
    };

    const goTo = (index) => {
      const maxIndex = Math.max(0, cards.length - visibleCount());
      current = Math.max(0, Math.min(index, maxIndex));
      track.style.transform = `translateX(-${current * getCardWidth()}px)`;
      updateDots();
    };

    if (prevBtn) prevBtn.addEventListener('click', () => { goTo(current - 1); resetAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { goTo(current + 1); resetAuto(); });

    const startAuto = () => {
      autoSlide = setInterval(() => {
        const maxIndex = Math.max(0, cards.length - visibleCount());
        goTo(current >= maxIndex ? 0 : current + 1);
      }, 4500);
    };
    const resetAuto = () => { clearInterval(autoSlide); startAuto(); };

    // Touch/swipe support
    let touchStartX = 0;
    track.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend', e => {
      const diff = touchStartX - e.changedTouches[0].clientX;
      if (Math.abs(diff) > 50) { diff > 0 ? goTo(current + 1) : goTo(current - 1); resetAuto(); }
    });

    window.addEventListener('resize', () => goTo(current));
    startAuto();
  }

    // ===== SERVICES OVERVIEW TABS =====
  const sovTabs = document.querySelectorAll('.sov-tab');
  const sovPanels = document.querySelectorAll('.sov-panel');

  sovTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;

      // Update active tab button
      sovTabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      // Show the matching panel, hide the others
      sovPanels.forEach(panel => {
        const isMatch = panel.id === 'tab-' + target;
        panel.classList.toggle('active', isMatch);

        // Make cards inside the newly shown panel visible
        // (they use .reveal-up, which stays hidden until observed)
        if (isMatch) {
          panel.querySelectorAll('.reveal-up').forEach(card => card.classList.add('visible'));
        }
      });
    });
  });

  // ===== FAQ ACCORDION =====
  document.querySelectorAll('.faq-item').forEach(item => {
    const btn = item.querySelector('.faq-q');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      // Close all
      document.querySelectorAll('.faq-item.open').forEach(i => i.classList.remove('open'));
      // Open clicked if was closed
      if (!isOpen) item.classList.add('open');
    });
  });

  // ===== SMOOTH ACTIVE NAV HIGHLIGHT ON SCROLL =====
  const sections = document.querySelectorAll('section[id]');
  const navLinkEls = document.querySelectorAll('.nav-link');
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinkEls.forEach(l => l.classList.remove('active'));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => sectionObserver.observe(s));

  // ===== HEADER LINK ACTIVE STATE =====
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPage || (currentPage === '' && href === 'index.html')) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  // ===== FLOATING BUTTONS ENTRANCE ANIMATION =====
  const floatingBtns = document.getElementById('floatingButtons');
  if (floatingBtns) {
    setTimeout(() => {
      floatingBtns.style.opacity = '0';
      floatingBtns.style.transform = 'translateX(60px)';
      floatingBtns.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
      floatingBtns.style.display = 'flex';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          floatingBtns.style.opacity = '1';
          floatingBtns.style.transform = 'translateX(0)';
        });
      });
    }, 3000);
  }

  // ===== CURSOR GLOW EFFECT (DESKTOP) =====
  if (window.innerWidth > 1024) {
    const glow = document.createElement('div');
    glow.style.cssText = `
      position: fixed;
      width: 300px; height: 300px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(92,184,92,0.06) 0%, transparent 70%);
      pointer-events: none;
      z-index: 0;
      transform: translate(-50%, -50%);
      transition: left 0.15s ease, top 0.15s ease;
    `;
    document.body.appendChild(glow);
    document.addEventListener('mousemove', e => {
      glow.style.left = e.clientX + 'px';
      glow.style.top = e.clientY + 'px';
    });
  }

  // ===== PARALLAX HERO =====
  window.addEventListener('scroll', () => {
    const hero = document.querySelector('.hero-bg-img');
    if (hero && window.scrollY < window.innerHeight) {
      hero.style.transform = `scale(1.05) translateY(${window.scrollY * 0.25}px)`;
    }
  }, { passive: true });

  // ===== SERVICE CARD 3D TILT =====
  document.querySelectorAll('.service-card, .why-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(800px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-8px)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // ===== IMAGE LAZY LOADING =====
  const images = document.querySelectorAll('img[src]');
  if ('IntersectionObserver' in window) {
    const imgObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.style.transition = 'opacity 0.4s ease';
          img.style.opacity = '0';
          const tempImg = new Image();
          tempImg.onload = () => {
            img.style.opacity = '1';
          };
          tempImg.src = img.src;
          imgObserver.unobserve(img);
        }
      });
    }, { rootMargin: '200px' });
    images.forEach(img => imgObserver.observe(img));
  }

  // ===== MARQUEE PAUSE ON HOVER =====
  const marqueeTrack = document.querySelector('.marquee-track');
  if (marqueeTrack) {
    marqueeTrack.addEventListener('mouseenter', () => {
      marqueeTrack.style.animationPlayState = 'paused';
    });
    marqueeTrack.addEventListener('mouseleave', () => {
      marqueeTrack.style.animationPlayState = 'running';
    });
  }

  // ===== SCROLL PROGRESS INDICATOR =====
  const progressBar = document.createElement('div');
  progressBar.style.cssText = `
    position: fixed;
    top: 0; left: 0;
    height: 3px;
    background: linear-gradient(90deg, #2E7D32, #76C442);
    z-index: 9998;
    width: 0%;
    transition: width 0.1s ease;
  `;
  document.body.appendChild(progressBar);
  window.addEventListener('scroll', () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = (window.scrollY / scrollable) * 100;
    progressBar.style.width = scrolled + '%';
  }, { passive: true });

  // ===== ENQUIRY BUTTON PULSE =====
  const enquiryBtns = document.querySelectorAll('.btn-enquiry, .enquiry-btn');
  enquiryBtns.forEach(btn => {
    setInterval(() => {
      btn.style.boxShadow = '0 0 0 0 rgba(92,184,92,0.7)';
      btn.style.animation = 'none';
      btn.offsetHeight; // Reflow
      btn.style.animation = 'enquiryPulse 1.5s ease';
    }, 5000);
  });

  // Inject pulse keyframe
  const style = document.createElement('style');
  style.textContent = `
    @keyframes enquiryPulse {
      0% { box-shadow: 0 0 0 0 rgba(92,184,92,0.6); }
      70% { box-shadow: 0 0 0 14px rgba(92,184,92,0); }
      100% { box-shadow: 0 0 0 0 rgba(92,184,92,0); }
    }
    .whatsapp-btn {
      box-shadow: 0 4px 20px rgba(37,211,102,0.4);
    }
  `;
  document.head.appendChild(style);

  console.log('%c🏗️ GKCI Homes Private Limited', 'color: #5CB85C; font-size: 18px; font-weight: bold;');
  console.log('%cBuilding Dreams, Creating Spaces, Delivering Excellence.', 'color: #888; font-size: 12px;');
});


// ===== TESTIMONIALS SLIDER =====
(function () {
  const track = document.getElementById('tsTrack');
  const viewport = document.getElementById('tsViewport');
  const dotsEl = document.getElementById('tsDots');
  const prevBtn = document.getElementById('tsPrev');
  const nextBtn = document.getElementById('tsNext');
  if (!track || !viewport || !dotsEl || !prevBtn || !nextBtn) return;

  const cards = Array.from(track.querySelectorAll('.ts-card'));
  let current = 0;
  let autoTimer = null;

  function getVisible() {
    const w = viewport.offsetWidth;
    if (w < 600) return 1;
    if (w < 960) return 2;
    return 3;
  }

  function setCardWidths() {
    const vis = getVisible();
    const gap = 24;
    const cardW = (viewport.offsetWidth - gap * (vis - 1)) / vis;
    cards.forEach(c => {
      c.style.width = cardW + 'px';
      c.style.minWidth = cardW + 'px';
    });
  }

  function maxIndex() {
    return Math.max(0, cards.length - getVisible());
  }

  function buildDots() {
    dotsEl.innerHTML = '';
    for (let i = 0; i <= maxIndex(); i++) {
      const d = document.createElement('button');
      d.className = 'ts-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      d.addEventListener('click', () => goTo(i));
      dotsEl.appendChild(d);
    }
  }

  function updateDots() {
    dotsEl.querySelectorAll('.ts-dot').forEach((d, i) =>
      d.classList.toggle('active', i === current)
    );
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxIndex()));
    const gap = 24;
    const cardW = cards[0] ? cards[0].offsetWidth : 0;
    track.style.transform = 'translateX(-' + (current * (cardW + gap)) + 'px)';
    updateDots();
  }

  function startAuto() {
    clearInterval(autoTimer);
    autoTimer = setInterval(() => {
      goTo(current >= maxIndex() ? 0 : current + 1);
    }, 4500);
  }

  prevBtn.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  let touchX = 0;
  track.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener('touchend', e => {
    const diff = touchX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) { goTo(diff > 0 ? current + 1 : current - 1); startAuto(); }
  });

  window.addEventListener('resize', () => {
    setCardWidths();
    buildDots();
    goTo(Math.min(current, maxIndex()));
  });

  setCardWidths();
  buildDots();
  goTo(0);
  startAuto();
})();