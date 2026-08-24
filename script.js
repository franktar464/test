/**
 * Manor & Schuster - Global JavaScript
 * Interactions, animations, accordions, and form state handling.
 */

document.addEventListener('DOMContentLoaded', () => {
  initNavbarScroll();
  initMobileMenu();
  initScrollReveal();
  initAccordions();
  initAttorneyBioToggles();
  initContactForm();
  initSmoothScroll();
});

/**
 * 1. Fixed Top Navbar Scroll State
 * Adds .scrolled class when user scrolls beyond 40px
 */
function initNavbarScroll() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  let ticking = false;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(handleScroll);
      ticking = true;
    }
  }, { passive: true });

  // Initial check on page load
  handleScroll();
}

/**
 * 2. Mobile Hamburger Menu & Slide-in Overlay
 */
function initMobileMenu() {
  const hamburger = document.querySelector('.hamburger');
  const overlay = document.querySelector('.mobile-overlay');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (!hamburger || !overlay) return;

  const toggleMenu = (open) => {
    const shouldOpen = typeof open === 'boolean' ? open : !hamburger.classList.contains('is-active');
    hamburger.classList.toggle('is-active', shouldOpen);
    overlay.classList.toggle('is-active', shouldOpen);
    hamburger.setAttribute('aria-expanded', shouldOpen ? 'true' : 'false');
    document.body.style.overflow = shouldOpen ? 'hidden' : '';
  };

  hamburger.addEventListener('click', () => toggleMenu());

  // Close when clicking links
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('is-active')) {
      toggleMenu(false);
    }
  });

  // Close on overlay background click outside list
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      toggleMenu(false);
    }
  });
}

/**
 * 3. IntersectionObserver for Scroll-Reveal Animations
 */
function initScrollReveal() {
  const revealElements = document.querySelectorAll('.reveal');
  if (!revealElements.length) return;

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('revealed');
          obs.unobserve(entry.target);
        }
      });
    }, {
      root: null,
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px'
    });

    revealElements.forEach(el => observer.observe(el));
  } else {
    // Fallback for older browsers
    revealElements.forEach(el => el.classList.add('revealed'));
  }
}

/**
 * 4. Practice Areas Accordion (Single-item open at a time)
 */
function initAccordions() {
  const accordionItems = document.querySelectorAll('.accordion-item');
  if (!accordionItems.length) return;

  accordionItems.forEach(item => {
    const header = item.querySelector('.accordion-header');
    const panel = item.querySelector('.accordion-panel');
    if (!header || !panel) return;

    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Close all items
      accordionItems.forEach(otherItem => {
        otherItem.classList.remove('active');
        const otherHeader = otherItem.querySelector('.accordion-header');
        const otherPanel = otherItem.querySelector('.accordion-panel');
        if (otherHeader) otherHeader.setAttribute('aria-expanded', 'false');
        if (otherPanel) otherPanel.style.maxHeight = null;
      });

      // If clicked item was not active, open it
      if (!isActive) {
        item.classList.add('active');
        header.setAttribute('aria-expanded', 'true');
        panel.style.maxHeight = panel.scrollHeight + 'px';
      }
    });
  });

  // Auto-open first accordion item if on practice-areas page
  const firstItem = accordionItems[0];
  if (firstItem) {
    const firstHeader = firstItem.querySelector('.accordion-header');
    const firstPanel = firstItem.querySelector('.accordion-panel');
    if (firstHeader && firstPanel) {
      firstItem.classList.add('active');
      firstHeader.setAttribute('aria-expanded', 'true');
      firstPanel.style.maxHeight = firstPanel.scrollHeight + 'px';
    }
  }
}

/**
 * 5. Attorney Bios Inline Expand/Collapse
 */
function initAttorneyBioToggles() {
  const bioButtons = document.querySelectorAll('.attorney-toggle-btn');
  if (!bioButtons.length) return;

  bioButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const card = btn.closest('.attorney-card');
      if (!card) return;

      const isExpanded = card.classList.contains('expanded');
      const bioDrawer = card.querySelector('.attorney-expanded-bio');
      const toggleText = btn.querySelector('.toggle-label');

      if (isExpanded) {
        card.classList.remove('expanded');
        btn.setAttribute('aria-expanded', 'false');
        if (bioDrawer) bioDrawer.style.maxHeight = null;
        if (toggleText) toggleText.textContent = 'View Full Biography';
      } else {
        card.classList.add('expanded');
        btn.setAttribute('aria-expanded', 'true');
        if (bioDrawer) {
          bioDrawer.style.maxHeight = bioDrawer.scrollHeight + 'px';
        }
        if (toggleText) toggleText.textContent = 'Hide Biography';
      }
    });
  });
}

/**
 * 6. Contact Form Validation & JS Success State Swap
 */
function initContactForm() {
  const form = document.getElementById('consultation-form');
  const successState = document.getElementById('form-success-message');
  const resetBtn = document.getElementById('form-reset-btn');

  if (!form) return;

  // Floating label active states for pre-filled / changed inputs
  const inputs = form.querySelectorAll('.form-control');
  inputs.forEach(input => {
    const parent = input.closest('.form-group');
    if (!parent) return;

    const checkValue = () => {
      if (input.value.trim() !== '') {
        parent.classList.add('has-value');
      } else {
        parent.classList.remove('has-value');
      }
    };

    input.addEventListener('input', checkValue);
    input.addEventListener('change', checkValue);
    input.addEventListener('blur', checkValue);
    checkValue();
  });

  // Client-side Validation Helper
  const validateField = (input) => {
    const parent = input.closest('.form-group');
    if (!parent) return true;

    const isRequired = input.hasAttribute('required');
    const value = input.value.trim();
    let isValid = true;

    if (isRequired && value === '') {
      isValid = false;
    } else if (input.type === 'email' && value !== '') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      isValid = emailRegex.test(value);
    } else if (input.type === 'tel' && value !== '') {
      const phoneRegex = /^[0-9+()#.\s\/-]{7,}$/;
      isValid = phoneRegex.test(value);
    }

    if (!isValid) {
      parent.classList.add('error');
    } else {
      parent.classList.remove('error');
    }

    return isValid;
  };

  inputs.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      const parent = input.closest('.form-group');
      if (parent && parent.classList.contains('error')) {
        validateField(input);
      }
    });
  });

  // Form Submit Handler
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    let isAllValid = true;
    inputs.forEach(input => {
      if (!validateField(input)) {
        isAllValid = false;
      }
    });

    if (!isAllValid) {
      const firstError = form.querySelector('.form-group.error .form-control');
      if (firstError) firstError.focus();
      return;
    }

    // Submit animation / simulate response
    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = 'Transmitting Inquiries...';
    }

    setTimeout(() => {
      // Hide form, show confirmation state
      form.style.display = 'none';
      if (successState) {
        successState.style.display = 'block';
        successState.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 600);
  });

  // Reset button to submit another consultation inquiry
  if (resetBtn && successState) {
    resetBtn.addEventListener('click', () => {
      form.reset();
      inputs.forEach(input => {
        const parent = input.closest('.form-group');
        if (parent) {
          parent.classList.remove('has-value');
          parent.classList.remove('error');
        }
      });
      const submitBtn = form.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span>Submit Consultation Request</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
      }
      successState.style.display = 'none';
      form.style.display = 'block';
    });
  }
}

/**
 * 7. Smooth Scrolling for on-page hash links
 */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#' || href === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });
      }
    });
  });
}
