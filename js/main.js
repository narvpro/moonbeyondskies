/* =====================================================
   MOON BEYOND SKIES — Main JavaScript
   ===================================================== */
(function () {
  'use strict';

  /* ── Sticky Navigation ── */
  const nav = document.getElementById('mainNav');
  if (nav) {
    function handleScroll() {
      nav.classList.toggle('scrolled', window.scrollY > 20);
    }
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
  }

  /* ── Mobile Menu ── */
  const toggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  if (toggle && navLinks) {
    toggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('open');
      toggle.classList.toggle('open', isOpen);
      toggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close on any link click
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('open')) {
        navLinks.classList.remove('open');
        toggle.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        toggle.focus();
      }
    });
  }

  /* ── Active Nav Link ── */
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav__link[href]').forEach(function (link) {
    const href = link.getAttribute('href').split('#')[0];
    if (href === currentFile || (currentFile === '' && href === 'index.html')) {
      link.classList.add('active');
    }
  });

  /* ── Scroll-reveal Animations (Intersection Observer) ── */
  const animateEls = document.querySelectorAll('[data-animate]');
  if (animateEls.length > 0) {
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('animated');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -48px 0px' }
      );
      animateEls.forEach(function (el) { observer.observe(el); });
    } else {
      animateEls.forEach(function (el) { el.classList.add('animated'); });
    }
  }

  /* ── Smooth Scroll for anchor links ── */
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = parseInt(
          getComputedStyle(document.documentElement).getPropertyValue('--nav-h')
        ) || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
        window.scrollTo({ top: top, behavior: 'smooth' });
      }
    });
  });

  /* ── Form Handling ── */
  function initForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      let valid = true;

      // Validate required fields
      form.querySelectorAll('[required]').forEach(function (field) {
        const group = field.closest('.form-group');
        const isEmpty = !field.value.trim();

        // Email format check
        const isEmailInvalid =
          field.type === 'email' &&
          field.value.trim() &&
          !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());

        if (isEmpty || isEmailInvalid) {
          valid = false;
          group && group.classList.add('has-error');
        } else {
          group && group.classList.remove('has-error');
        }
      });

      if (!valid) return;

      // Simulate submission
      const submitBtn = form.querySelector('[type="submit"]');
      if (submitBtn) {
        const origText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';

        setTimeout(function () {
          const successEl = form.closest('.form-box, form').querySelector('.form-success');
          if (successEl) {
            form.style.display = 'none';
            successEl.style.display = 'block';
          } else {
            submitBtn.textContent = '✓ Sent successfully!';
            submitBtn.style.background = '#38A169';
            submitBtn.style.borderColor = '#38A169';
            setTimeout(function () {
              submitBtn.textContent = origText;
              submitBtn.style.background = '';
              submitBtn.style.borderColor = '';
              submitBtn.disabled = false;
              form.reset();
            }, 4000);
          }
        }, 1200);
      }
    });

    // Clear error on input
    form.querySelectorAll('.form-input, .form-textarea, .form-select').forEach(function (field) {
      field.addEventListener('input', function () {
        const group = field.closest('.form-group');
        group && group.classList.remove('has-error');
      });
    });
  }

  initForm('contactForm');
  initForm('bookingForm');
  initForm('consultForm');

  /* ── Animated counter for stats ── */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const duration = 1600;
    const start = performance.now();

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      const value = Math.round(eased * target);
      el.textContent = value + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  const countEls = document.querySelectorAll('[data-count]');
  if (countEls.length > 0 && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    countEls.forEach(function (el) { counterObserver.observe(el); });
  }
})();
