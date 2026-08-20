/* ═══════════════════════════════════════════════════════════════════
   JUDY MAE E. FUENTES — PORTFOLIO JAVASCRIPT
   Handles: Navigation, scroll effects, animations, portfolio filter,
            mobile menu, contact form, active nav tracking
   ═══════════════════════════════════════════════════════════════════ */

'use strict';

/* ─── DOM CACHE ──────────────────────────────────────────────────── */
const navbar       = document.getElementById('navbar');
const hamburger    = document.getElementById('hamburger-btn');
const mobileMenu   = document.getElementById('mobile-menu');
const mobileOverlay = document.getElementById('mobile-overlay');
const mobileClose  = document.getElementById('mobile-close-btn');
const mobileLinks  = document.querySelectorAll('.mobile-link');
const navLinks     = document.querySelectorAll('.nav-link');
const sections     = document.querySelectorAll('section[id]');
const revealEls    = document.querySelectorAll('.reveal');
const filterBtns   = document.querySelectorAll('.filter-btn');
const portfolioItems = document.querySelectorAll('.portfolio-item');
const contactForm  = document.getElementById('contact-form');
const formSuccess  = document.getElementById('form-success');

/* ─── NAVBAR SCROLL BEHAVIOR ─────────────────────────────────────── */
let lastScrollY = 0;

function handleNavbarScroll() {
  const scrollY = window.scrollY;
  if (scrollY > 60) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
  lastScrollY = scrollY;
}

/* ─── ACTIVE NAV LINK ON SCROLL ──────────────────────────────────── */
function updateActiveNavLink() {
  const scrollPos = window.scrollY + 120;
  let currentSectionId = '';

  sections.forEach(section => {
    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
      currentSectionId = section.getAttribute('id');
    }
  });

  navLinks.forEach(link => {
    link.classList.remove('active');
    const href = link.getAttribute('href');
    if (href === `#${currentSectionId}`) {
      link.classList.add('active');
    }
  });
}

/* ─── SCROLL-REVEAL INTERSECTION OBSERVER ────────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Only unobserve non-repeating elements
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12,
    rootMargin: '0px 0px -48px 0px'
  }
);

revealEls.forEach(el => revealObserver.observe(el));

/* ─── MOBILE MENU ────────────────────────────────────────────────── */
function openMobileMenu() {
  mobileMenu.classList.add('open');
  mobileOverlay.classList.add('active');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMobileMenu() {
  mobileMenu.classList.remove('open');
  mobileOverlay.classList.remove('active');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.contains('open');
  isOpen ? closeMobileMenu() : openMobileMenu();
});

mobileClose.addEventListener('click', closeMobileMenu);
mobileOverlay.addEventListener('click', closeMobileMenu);
mobileLinks.forEach(link => link.addEventListener('click', closeMobileMenu));

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
    closeMobileMenu();
  }
});

/* ─── SMOOTH SCROLL FOR ALL ANCHOR LINKS ─────────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const targetEl = document.querySelector(targetId);
    if (targetEl) {
      e.preventDefault();
      const navHeight = navbar.offsetHeight;
      const targetPos = targetEl.getBoundingClientRect().top + window.scrollY - navHeight - 16;
      window.scrollTo({ top: targetPos, behavior: 'smooth' });
    }
  });
});

/* ─── PORTFOLIO FILTER ───────────────────────────────────────────── */
filterBtns.forEach(btn => {
  btn.addEventListener('click', function() {
    // Update active state
    filterBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    this.classList.add('active');
    this.setAttribute('aria-selected', 'true');

    const filter = this.getAttribute('data-filter');

    portfolioItems.forEach((item, index) => {
      const category = item.getAttribute('data-category');
      const shouldShow = filter === 'all' || category === filter;

      if (shouldShow) {
        item.classList.remove('hidden');
        // Stagger animation
        item.style.opacity = '0';
        item.style.transform = 'translateY(20px)';
        setTimeout(() => {
          item.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
          item.style.opacity = '';
          item.style.transform = '';
        }, index * 60);
      } else {
        item.classList.add('hidden');
        item.style.opacity = '';
        item.style.transform = '';
        item.style.transition = '';
      }
    });
  });
});

/* ─── CONTACT FORM ───────────────────────────────────────────────── */
if (contactForm) {
  contactForm.addEventListener('submit', function(e) {
    e.preventDefault();

    const submitBtn = document.getElementById('form-submit-btn');

    // Validate
    const name    = document.getElementById('form-name').value.trim();
    const email   = document.getElementById('form-email').value.trim();
    const subject = document.getElementById('form-subject').value.trim();
    const message = document.getElementById('form-message').value.trim();

    if (!name || !email || !subject || !message) {
      shakeButton(submitBtn);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      document.getElementById('form-email').focus();
      shakeButton(submitBtn);
      return;
    }

    // Indicate sending state
    submitBtn.textContent = 'Sending…';
    submitBtn.disabled = true;
    submitBtn.style.opacity = '0.7';

    // Send real email to judy.fuentes2405@gmail.com via FormSubmit API
    fetch('https://formsubmit.co/ajax/judy.fuentes2405@gmail.com', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify({
        name: name,
        email: email,
        _subject: `[Portfolio Inquiry] ${subject}`,
        message: message,
        _captcha: 'false'
      })
    })
    .then(response => response.json())
    .then(data => {
      contactForm.reset();
      submitBtn.textContent = 'Send Message';
      submitBtn.disabled = false;
      submitBtn.style.opacity = '';
      if (formSuccess) {
        formSuccess.classList.add('show');
        setTimeout(() => formSuccess.classList.remove('show'), 6000);
      }
    })
    .catch(error => {
      console.warn('FormSubmit endpoint offline/blocked, using mailto fallback:', error);
      // Fallback: Open user's email client directly with mailto link
      const mailtoUrl = `mailto:judy.fuentes2405@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
      window.location.href = mailtoUrl;

      submitBtn.textContent = 'Send Message';
      submitBtn.disabled = false;
      submitBtn.style.opacity = '';
    });
  });
}

function shakeButton(btn) {
  btn.style.animation = 'none';
  btn.offsetHeight; // force reflow
  btn.style.animation = 'shake 0.4s ease';
  btn.addEventListener('animationend', () => {
    btn.style.animation = '';
  }, { once: true });
}

// Inject shake keyframes
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-6px); }
    40% { transform: translateX(6px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
`;
document.head.appendChild(shakeStyle);

/* ─── INPUT FOCUS ENHANCEMENT ────────────────────────────────────── */
document.querySelectorAll('.form-input').forEach(input => {
  input.addEventListener('focus', function() {
    this.parentElement.querySelector('.form-label').style.color = 'var(--olive-deep)';
  });
  input.addEventListener('blur', function() {
    this.parentElement.querySelector('.form-label').style.color = '';
  });
});

/* ─── SCROLL EVENTS ──────────────────────────────────────────────── */
let ticking = false;

window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => {
      handleNavbarScroll();
      updateActiveNavLink();
      ticking = false;
    });
    ticking = true;
  }
}, { passive: true });

/* ─── INITIAL CALLS ──────────────────────────────────────────────── */
handleNavbarScroll();
updateActiveNavLink();

/* ─── NUMBER COUNTER ANIMATION ───────────────────────────────────── */
// Animate achievement numbers when they come into view
const achievementNums = document.querySelectorAll('.achievement-num');
const numObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const el = entry.target;
      const text = el.textContent.trim();
      if (/^\d+$/.test(text.replace(/^0+/, '') || '0')) {
        const target = parseInt(text, 10);
        animateCounter(el, 0, target, 1200, text.length > 1 ? text[0] === '0' : false);
      }
      numObserver.unobserve(el);
    }
  });
}, { threshold: 0.5 });

achievementNums.forEach(el => numObserver.observe(el));

function animateCounter(el, start, end, duration, padZero) {
  const startTime = performance.now();
  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(start + (end - start) * eased);
    el.textContent = padZero ? String(current).padStart(2, '0') : String(current).padStart(2, '0');
    if (progress < 1) requestAnimationFrame(update);
  }
  requestAnimationFrame(update);
}

/* ─── CURSOR ENHANCEMENT (subtle) ────────────────────────────────── */
// Add smooth hover state class to interactive elements
document.querySelectorAll('.strength-card, .achievement-card, .portfolio-item, .contact-method').forEach(el => {
  el.addEventListener('mouseenter', function() {
    this.style.willChange = 'transform, box-shadow';
  });
  el.addEventListener('mouseleave', function() {
    this.style.willChange = '';
  });
});

/* ─── NAVBAR LOGO CLICK → SCROLL TOP ─────────────────────────────── */
const navLogoLink = document.getElementById('nav-logo-link');
if (navLogoLink) {
  navLogoLink.addEventListener('click', (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ─── PORTFOLIO ITEM CARD ENTRANCE ────────────────────────────────── */
// Ensure portfolio items that are visible on load get revealed
window.addEventListener('load', () => {
  // Re-check reveal elements after page load
  revealEls.forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      el.classList.add('visible');
    }
  });
});
