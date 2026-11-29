/**
 * interior.js — GKCI Homes Private Limited
 * Interior Design & Fit-Out page specific JS.
 * Handles: category tab switcher, stat counters,
 *          progress bar animation, FAQ accordion,
 *          gallery hover, process timeline reveal,
 *          hero entrance animations, style card tilt.
 * General: header, hamburger, back-to-top, floating
 *          buttons & scroll reveals handled by script.js
 */

(function () {
  'use strict';

  /* ============================================================
     1. CATEGORY TAB SWITCHER
     Switches between Residential / Commercial / Hospitality panels
  ============================================================ */
  function initCatSwitcher() {
    const buttons = document.querySelectorAll('.id-cat-btn');
    const panels  = document.querySelectorAll('.id-cat-panel');
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-cat');

        // Update buttons
        buttons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');

        // Update panels
        panels.forEach((p) => {
          p.classList.remove('active');
          if (p.id === `cat-${target}`) {
            p.classList.add('active');
            // Re-trigger reveal animations inside newly shown panel
            triggerPanelReveals(p);
            // Re-trigger progress bars inside panel
            triggerProgressBars(p);
          }
        });

        // Smooth scroll to services section
        const servicesSection = document.getElementById('id-services');
        if (servicesSection) {
          const offset = servicesSection.getBoundingClientRect().top + window.scrollY - 80;
          window.scrollTo({ top: offset, behavior: 'smooth' });
        }
      });
    });
  }

  /* Re-trigger reveal-up/left/right on elements inside a panel */
  function triggerPanelReveals(panel) {
    const revealEls = panel.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');
    revealEls.forEach((el) => {
      el.classList.remove('revealed');
      // Force reflow then re-add
      void el.offsetWidth;
      setTimeout(() => el.classList.add('revealed'), 80);
    });
  }


  /* ============================================================
     2. STAT COUNTERS  (Stats Bar)
  ============================================================ */
  function easeOutExpo(t) {
    return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
  }

  function animateCounter(el, target, duration) {
    const start = performance.now();
    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      el.textContent  = Math.round(easeOutExpo(progress) * target);
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }

  function initStatCounters() {
    const nums = document.querySelectorAll('.id-stat-num[data-target]');
    if (!nums.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el     = entry.target;
            const target = parseInt(el.getAttribute('data-target'), 10);
            const dur    = target >= 100 ? 2000 : target >= 45 ? 1600 : 1200;
            animateCounter(el, target, dur);
            observer.unobserve(el);
          }
        });
      },
      { threshold: 0.5 }
    );

    nums.forEach((el) => observer.observe(el));
  }


  /* ============================================================
     3. PROGRESS BARS  (wcu-r-bar-fill inside reason cards)
     Animates bars when they scroll into view
  ============================================================ */
  function triggerProgressBars(scope) {
    const bars = (scope || document).querySelectorAll('.wcu-r-bar-fill:not(.animated)');
    bars.forEach((bar) => bar.classList.add('animated'));
  }

  function initProgressBars() {
    const bars = document.querySelectorAll('.wcu-r-bar-fill');
    if (!bars.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('animated');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );
    bars.forEach((bar) => observer.observe(bar));
  }


  /* ============================================================
     4. FAQ ACCORDION
  ============================================================ */
//   function initFAQ() {
//     const items = document.querySelectorAll('.faq-item');
//     if (!items.length) return;

//     items.forEach((item) => {
//       const btn = item.querySelector('.faq-q');
//       const ans = item.querySelector('.faq-a');
//       const icon = item.querySelector('.faq-icon');
//       if (!btn || !ans) return;

//       // Set initial max-height for transition
//       ans.style.maxHeight   = '0';
//       ans.style.overflow    = 'hidden';
//       ans.style.transition  = 'max-height 0.4s ease, opacity 0.3s ease';
//       ans.style.opacity     = '0';

//       btn.addEventListener('click', () => {
//         const isOpen = item.classList.contains('open');

//         // Close all
//         items.forEach((i) => {
//           i.classList.remove('open');
//           const a = i.querySelector('.faq-a');
//           const ic = i.querySelector('.faq-icon');
//           if (a)  { a.style.maxHeight = '0'; a.style.opacity = '0'; }
//           if (ic) ic.textContent = '+';
//         });

//         // Open clicked (if it was closed)
//         if (!isOpen) {
//           item.classList.add('open');
//           ans.style.maxHeight = ans.scrollHeight + 'px';
//           ans.style.opacity   = '1';
//           if (icon) icon.textContent = '−';
//         }
//       });
//     });
//   }


  /* ============================================================
     5. HERO ENTRANCE ANIMATIONS
     Staggers in: pill → title → subtitle → actions → tags
  ============================================================ */
  function initHeroEntrance() {
    const elements = [
      { sel: '.id-hero-pill',     delay: 0.1  },
      { sel: '.id-hero-title',    delay: 0.28 },
      { sel: '.id-hero-sub',      delay: 0.48 },
      { sel: '.id-hero-actions',  delay: 0.62 },
      { sel: '.id-style-tags',    delay: 0.76 },
    ];

    elements.forEach(({ sel, delay }) => {
      const el = document.querySelector(sel);
      if (!el) return;
      el.style.opacity   = '0';
      el.style.transform = 'translateY(28px)';
      el.style.transition = `opacity 0.65s ease ${delay}s, transform 0.65s ease ${delay}s`;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.opacity   = '1';
          el.style.transform = 'translateY(0)';
        });
      });
    });

    // Big bg text fades in separately
    const bgText = document.querySelector('.id-hero-bgtext');
    if (bgText) {
      bgText.style.opacity    = '0';
      bgText.style.transition = 'opacity 1.2s ease 0.5s';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { bgText.style.opacity = '1'; });
      });
    }
  }


  /* ============================================================
     6. FLOATING ORB MOUSE PARALLAX (subtle desktop only)
  ============================================================ */
  function initOrbParallax() {
    const orbs = document.querySelectorAll('.id-orb');
    if (!orbs.length || window.matchMedia('(hover: none)').matches) return;

    const hero = document.querySelector('.id-hero');
    if (!hero) return;

    hero.addEventListener('mousemove', (e) => {
      const rect = hero.getBoundingClientRect();
      const cx   = rect.width  / 2;
      const cy   = rect.height / 2;
      const dx   = (e.clientX - rect.left  - cx) / cx;
      const dy   = (e.clientY - rect.top   - cy) / cy;

      orbs.forEach((orb, i) => {
        const factor = (i + 1) * 12;
        orb.style.transform = `translate(${dx * factor}px, ${dy * factor}px) scale(1.05)`;
        orb.style.transition = 'transform 0.8s ease';
      });
    });

    hero.addEventListener('mouseleave', () => {
      orbs.forEach((orb) => {
        orb.style.transform  = '';
        orb.style.transition = 'transform 1.2s ease';
      });
    });
  }


  /* ============================================================
     7. STYLE CARD TILT  (desktop hover, 3D effect)
  ============================================================ */
  function initStyleCardTilt() {
    if (window.matchMedia('(hover: none)').matches) return;

    document.querySelectorAll('.id-style-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const dx   = (e.clientX - rect.left  - rect.width  / 2) / (rect.width  / 2);
        const dy   = (e.clientY - rect.top   - rect.height / 2) / (rect.height / 2);
        card.style.transform  = `translateY(-6px) rotateX(${-dy * 5}deg) rotateY(${dx * 5}deg)`;
        card.style.transition = 'transform 0.08s ease';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform  = '';
        card.style.transition = 'transform 0.45s ease, box-shadow 0.45s ease';
      });
    });
  }


  /* ============================================================
     8. PROCESS TIMELINE  — staggered scroll reveal
  ============================================================ */
  function initProcessTimeline() {
    const steps = document.querySelectorAll('.idp-step');
    if (!steps.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: '0px 0px -40px 0px' }
    );

    steps.forEach((step, i) => {
      step.style.opacity    = '0';
      step.style.transform  = 'translateY(32px)';
      step.style.transition = `opacity 0.55s ease ${i * 0.1}s, transform 0.55s ease ${i * 0.1}s`;
      observer.observe(step);
    });

    if (!document.getElementById('idpRevealStyle')) {
      const s = document.createElement('style');
      s.id = 'idpRevealStyle';
      s.textContent = `.idp-step.revealed { opacity: 1 !important; transform: translateY(0) !important; }`;
      document.head.appendChild(s);
    }
  }


  /* ============================================================
     9. GALLERY ITEM  — keyboard accessibility + touch tap overlay
  ============================================================ */
  function initGallery() {
    const items = document.querySelectorAll('.id-gal-item');
    if (!items.length) return;

    // On touch devices show overlay on first tap, navigate on second
    let lastTapped = null;

    items.forEach((item) => {
      item.setAttribute('tabindex', '0');

      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          item.classList.toggle('touch-active');
        }
      });

      item.addEventListener('touchstart', (e) => {
        if (lastTapped !== item) {
          e.preventDefault();
          items.forEach((i) => i.classList.remove('touch-active'));
          item.classList.add('touch-active');
          lastTapped = item;
        } else {
          lastTapped = null;
        }
      }, { passive: false });
    });

    // Inject touch-active overlay visibility
    if (!document.getElementById('galTouchStyle')) {
      const s = document.createElement('style');
      s.id = 'galTouchStyle';
      s.textContent = `.id-gal-item.touch-active .id-gal-overlay { opacity: 1 !important; }`;
      document.head.appendChild(s);
    }
  }


  /* ============================================================
     10. STYLE TAGS  — stagger entrance in hero
  ============================================================ */
  function initStyleTags() {
    const tags = document.querySelectorAll('.id-style-tags .ist');
    tags.forEach((tag, i) => {
      tag.style.animationDelay = `${0.8 + i * 0.1}s`;
    });
  }


  /* ============================================================
     11. IDW CARDS  — why-choose cards progress bar trigger
  ============================================================ */
  function initWhyCards() {
    const cards = document.querySelectorAll('.idw-card');
    if (!cards.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('why-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    cards.forEach((card, i) => {
      card.style.opacity   = '0';
      card.style.transform = 'translateY(24px)';
      card.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`;
      observer.observe(card);
    });

    if (!document.getElementById('idwRevealStyle')) {
      const s = document.createElement('style');
      s.id = 'idwRevealStyle';
      s.textContent = `.idw-card.why-visible { opacity: 1 !important; transform: translateY(0) !important; }`;
      document.head.appendChild(s);
    }
  }


  /* ============================================================
     12. SCROLL-TRIGGERED HERO PARALLAX (bg image)
  ============================================================ */
  function initHeroParallax() {
    const img = document.querySelector('.id-hero-img');
    if (!img || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          const y = window.scrollY;
          img.style.transform = `scale(1.05) translateY(${y * 0.2}px)`;
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });
  }


  /* ============================================================
     INIT ALL
  ============================================================ */
  function init() {
    initHeroEntrance();
    initHeroParallax();
    initStyleTags();
    initOrbParallax();
    initCatSwitcher();
    initStatCounters();
    initProgressBars();
    initFAQ();
    initProcessTimeline();
    initStyleCardTilt();
    initGallery();
    initWhyCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();