/**
 * about.js — GKCI Homes Private Limited
 * Handles: counter animation, certificate lightbox,
 *          timeline reveal, and any about-page-specific JS.
 *          General scroll reveals, header, hamburger, back-to-top
 *          and floating buttons are handled by script.js.
 */

(function () {
  'use strict';

  /* ============================================================
     1. ANIMATED COUNTERS  (Stats Band)
     Counts up when the stats band enters the viewport
  ============================================================ */
  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  function animateCounter(el, target, duration) {
    const start = performance.now();
    const startVal = 0;

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = easeOutQuart(progress);
      const current = Math.round(startVal + (target - startVal) * eased);
      el.textContent = current;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  function initCounters() {
    const statNums = document.querySelectorAll('.sb-num[data-target]');
    if (!statNums.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const target = parseInt(el.getAttribute('data-target'), 10);
            const duration = target >= 200 ? 2200 : target >= 100 ? 1800 : 1400;
            animateCounter(el, target, duration);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.4 }
    );

    statNums.forEach((el) => observer.observe(el));
  }


  /* ============================================================
     2. CERTIFICATE LIGHTBOX
  ============================================================ */
  function initCertLightbox() {
    const lightbox  = document.getElementById('certLightbox');
    const backdrop  = document.getElementById('clbBackdrop');
    const closeBtn  = document.getElementById('clbClose');
    const clbTitle  = document.getElementById('clbTitle');
    const clbImg    = document.getElementById('clbImg');

    if (!lightbox) return;

    // Open on zoom-button click
    document.querySelectorAll('.cert-zoom-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const src   = btn.getAttribute('data-cert');
        const title = btn.getAttribute('data-title');
        clbImg.src        = src;
        clbImg.alt        = title;
        clbTitle.textContent = title;
        lightbox.classList.add('open');
        document.body.style.overflow = 'hidden';
      });
    });

    // Also open when clicking the cert card image itself
    document.querySelectorAll('.cert-img-wrap').forEach((wrap) => {
      wrap.addEventListener('click', () => {
        const btn = wrap.querySelector('.cert-zoom-btn');
        if (btn) btn.click();
      });
    });

    function closeLightbox() {
      lightbox.classList.remove('open');
      document.body.style.overflow = '';
      // Delay clearing src so the close animation finishes
      setTimeout(() => { clbImg.src = ''; }, 300);
    }

    closeBtn.addEventListener('click', closeLightbox);
    backdrop.addEventListener('click', closeLightbox);

    // ESC key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('open')) {
        closeLightbox();
      }
    });
  }


  /* ============================================================
     3. TIMELINE  — staggered reveal via IntersectionObserver
     (style.css reveal-left / reveal-right classes already handle
      the base animation; here we add a small sequential delay so
      items don't all pop in at once on fast scroll.)
  ============================================================ */
  function initTimelineReveal() {
    const items = document.querySelectorAll('.timeline-item');
    if (!items.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -60px 0px' }
    );

    items.forEach((item, i) => {
      item.style.transitionDelay = `${i * 0.08}s`;
      observer.observe(item);
    });
  }


  /* ============================================================
     4. STORY IMAGE — subtle parallax on scroll
  ============================================================ */
  function initStoryParallax() {
    const heroImg = document.querySelector('.about-hero-img');
    if (!heroImg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;

    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          // Subtle shift: moves slower than the page scroll
          heroImg.style.transform = `scale(1.05) translateY(${scrollY * 0.18}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }


  /* ============================================================
     5. ABOUT HERO CHIPS  — entrance stagger
  ============================================================ */
  function initHeroChips() {
    const chips = document.querySelectorAll('.about-hero-chips span');
    chips.forEach((chip, i) => {
      chip.style.opacity = '0';
      chip.style.transform = 'translateY(16px)';
      chip.style.transition = `opacity 0.5s ease ${0.6 + i * 0.1}s, transform 0.5s ease ${0.6 + i * 0.1}s`;
      // Trigger on next frame so transition fires
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          chip.style.opacity = '1';
          chip.style.transform = 'translateY(0)';
        });
      });
    });
  }


  /* ============================================================
     6. HERO TITLE — line-by-line entrance
  ============================================================ */
  function initHeroTitleEntrance() {
    const lines = document.querySelectorAll('.about-hero-title .line-1, .about-hero-title .line-2, .about-hero-title .line-3');
    lines.forEach((line, i) => {
      line.style.opacity = '0';
      line.style.transform = 'translateY(30px)';
      line.style.transition = `opacity 0.65s ease ${0.15 + i * 0.18}s, transform 0.65s ease ${0.15 + i * 0.18}s`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          line.style.opacity = '1';
          line.style.transform = 'translateY(0)';
        });
      });
    });
  }


  /* ============================================================
     7. STORY FLOATING CARD  — gentle bob animation
  ============================================================ */
  function initFloatingCard() {
    const card = document.querySelector('.story-floating-card');
    if (!card || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    card.style.animation = 'sfcBob 3.5s ease-in-out infinite';

    // Inject keyframes if not already present
    if (!document.getElementById('sfcBobKeyframes')) {
      const style = document.createElement('style');
      style.id = 'sfcBobKeyframes';
      style.textContent = `
        @keyframes sfcBob {
          0%, 100% { transform: translateY(0); }
          50%       { transform: translateY(-8px); }
        }
      `;
      document.head.appendChild(style);
    }
  }


  /* ============================================================
     8. VM CARDS  — tilt on hover (desktop only)
  ============================================================ */
  function initVMCardTilt() {
    if (window.matchMedia('(hover: none)').matches) return;

    document.querySelectorAll('.vm-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect   = card.getBoundingClientRect();
        const cx     = rect.left + rect.width  / 2;
        const cy     = rect.top  + rect.height / 2;
        const dx     = (e.clientX - cx) / (rect.width  / 2);
        const dy     = (e.clientY - cy) / (rect.height / 2);
        card.style.transform = `translateY(-6px) rotateX(${-dy * 4}deg) rotateY(${dx * 4}deg)`;
        card.style.transition = 'transform 0.1s ease';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
        card.style.transition = 'transform 0.4s ease, box-shadow 0.4s ease, border-color 0.4s ease';
      });
    });
  }


  /* ============================================================
     9. TEAM PILLAR CARDS  — sequential entrance on scroll
  ============================================================ */
  function initTeamPillars() {
    const cards = document.querySelectorAll('.tp-card');
    if (!cards.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2 }
    );

    cards.forEach((card, i) => {
      card.style.opacity = '0';
      card.style.transform = 'translateY(28px)';
      card.style.transition = `opacity 0.55s ease ${i * 0.1}s, transform 0.55s ease ${i * 0.1}s`;
      card.classList.add('tp-pending');
      observer.observe(card);
    });

    // Add revealed styles via a one-time injected rule
    if (!document.getElementById('tpRevealStyle')) {
      const style = document.createElement('style');
      style.id = 'tpRevealStyle';
      style.textContent = `.tp-card.revealed { opacity: 1 !important; transform: translateY(0) !important; }`;
      document.head.appendChild(style);
    }
  }


  /* ============================================================
     10. CERT CARDS  — hover ribbon shimmer
  ============================================================ */
  function initCertShimmer() {
    if (!document.getElementById('certShimmerStyle')) {
      const style = document.createElement('style');
      style.id = 'certShimmerStyle';
      style.textContent = `
        .cert-card::after {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(
            115deg,
            transparent 30%,
            rgba(255,255,255,0.08) 50%,
            transparent 70%
          );
          background-size: 200% 100%;
          background-position: 200% 0;
          transition: background-position 0.6s ease;
          pointer-events: none;
          border-radius: inherit;
        }
        .cert-card:hover::after {
          background-position: -200% 0;
        }
      `;
      document.head.appendChild(style);
    }
  }


  /* ============================================================
     INIT ALL
  ============================================================ */
  function init() {
    initHeroTitleEntrance();
    initHeroChips();
    initStoryParallax();
    initFloatingCard();
    initCounters();
    initCertLightbox();
    initTimelineReveal();
    initVMCardTilt();
    initTeamPillars();
    initCertShimmer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();