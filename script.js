/**
 * BroedersAI Website - Enhanced JavaScript
 * Features: Navigation, Smooth Scroll, Chat Widget, Form Validation, Analytics
 */
(function () {
  'use strict';

  // ========== Configuration ==========
  const config = {
    chatWidgetUrl: 'https://your-n8n-webhook-url.com/chat', // Vervang met je echte n8n URL
    scrollOffset: 80,
    animationDuration: 300,
    chatNotificationDelay: 15000, // Show notification after 15 seconds
  };

  // ========== DOM Elements ==========
  const elements = {
    navToggle: document.querySelector('.nav-toggle'),
    navLinks: document.querySelector('.nav-links'),
    header: document.querySelector('.site-header'),
    chatLaunch: document.getElementById('chatLaunch'),
    chatPanel: document.getElementById('chatPanel'),
    chatClose: document.getElementById('chatClose'),
    chatFrame: document.getElementById('chatFrame'),
    chatNotification: document.querySelector('.chat-notification'),
    contactForm: document.querySelector('.contact-form'),
    yearSpan: document.getElementById('year'),
  };

  // ========== Navigation ==========
  function initNavigation() {
    if (!elements.navToggle || !elements.navLinks) return;

    elements.navToggle.addEventListener('click', toggleNav);

    // Close menu when clicking a link
    elements.navLinks.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') closeNav();
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      if (
        !elements.navToggle.contains(e.target) &&
        !elements.navLinks.contains(e.target) &&
        elements.navLinks.classList.contains('open')
      ) {
        closeNav();
      }
    });
  }

  function toggleNav() {
    const isOpen = elements.navLinks.classList.toggle('open');
    elements.navToggle.setAttribute('aria-expanded', String(isOpen));
    const hamburger = elements.navToggle.querySelector('.hamburger');
    if (hamburger) hamburger.style.transform = isOpen ? 'rotate(45deg)' : 'rotate(0)';
  }

  function closeNav() {
    elements.navLinks.classList.remove('open');
    elements.navToggle.setAttribute('aria-expanded', 'false');
  }

  // ========== Smooth Scrolling ==========
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener('click', handleSmoothScroll);
    });
  }

  function handleSmoothScroll(e) {
    const href = e.currentTarget.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();

    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = targetPosition - config.scrollOffset;

    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    history.pushState(null, '', href);
  }

  // ========== Header Scroll Effect ==========
  function initHeaderScroll() {
    if (!elements.header) return;
    let lastScroll = 0;

    window.addEventListener(
      'scroll',
      throttle(() => {
        const currentScroll = window.pageYOffset;
        if (currentScroll > 50) elements.header.classList.add('scrolled');
        else elements.header.classList.remove('scrolled');

        if (currentScroll > lastScroll && currentScroll > 100) {
          elements.header.style.transform = 'translateY(-100%)';
        } else {
          elements.header.style.transform = 'translateY(0)';
        }
        lastScroll = currentScroll;
      }, 100)
    );
  }

  // ========== Chat Widget ==========
  function initChatWidget() {
    if (!elements.chatLaunch || !elements.chatPanel) return;

    elements.chatLaunch.addEventListener('click', toggleChat);
    elements.chatClose?.addEventListener('click', closeChat);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && elements.chatPanel.classList.contains('open')) closeChat();
    });

    setTimeout(() => {
      if (!localStorage.getItem('chatNotificationSeen')) showChatNotification();
    }, config.chatNotificationDelay);
  }

  function toggleChat() {
    const isOpen = elements.chatPanel.classList.contains('open');
    if (isOpen) closeChat();
    else openChat();
  }

  function openChat() {
    if (elements.chatFrame && elements.chatFrame.src === 'about:blank') {
      elements.chatFrame.src = config.chatWidgetUrl;
    }
    elements.chatPanel.classList.add('open');
    elements.chatPanel.setAttribute('aria-hidden', 'false');
    elements.chatLaunch.setAttribute('aria-expanded', 'true');
    hideChatNotification();
    trackEvent('Chat', 'open');
  }

  function closeChat() {
    elements.chatPanel.classList.remove('open');
    elements.chatPanel.setAttribute('aria-hidden', 'true');
    elements.chatLaunch.setAttribute('aria-expanded', 'false');
  }

  function showChatNotification() {
    elements.chatNotification?.classList.add('active');
  }
  function hideChatNotification() {
    elements.chatNotification?.classList.remove('active');
    localStorage.setItem('chatNotificationSeen', 'true');
  }

  // ========== Contact Form ==========
  function initContactForm() {
    if (!elements.contactForm) return;

    elements.contactForm.addEventListener('submit', handleFormSubmit);

    const inputs = elements.contactForm.querySelectorAll('input, textarea, select');
    inputs.forEach((input) => {
      input.addEventListener('blur', () => validateInput(input));
      input.addEventListener('input', () => clearError(input));
    });
  }

  function handleFormSubmit(e) {
    const form = e.target;
    const isValid = validateForm(form);
    if (isValid) {
      trackEvent('Form', 'submit', 'contact');
      showFormSuccess(form); // visuele bevestiging
    } else {
      e.preventDefault();
    }
  }

  function validateForm(form) {
    const inputs = form.querySelectorAll('[required]');
    let isValid = true;
    inputs.forEach((input) => {
      if (!validateInput(input)) isValid = false;
    });
    return isValid;
  }

  function validateInput(input) {
    const value = input.value.trim();
    let isValid = true;

    if (input.hasAttribute('required') && !value) {
      showError(input, 'Dit veld is verplicht');
      isValid = false;
    } else if (input.type === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        showError(input, 'Voer een geldig e-mailadres in');
        isValid = false;
      }
    } else if (input.type === 'tel' && value) {
      const phoneRegex = /^[\d\s\-\+\(\)]+$/;
      if (!phoneRegex.test(value) || value.replace(/\D/g, '').length < 10) {
        showError(input, 'Voer een geldig telefoonnummer in');
        isValid = false;
      }
    }
    return isValid;
  }

  function showError(input, message) {
    clearError(input);
    const error = document.createElement('span');
    error.className = 'form-error';
    error.textContent = message;
    error.style.cssText = 'color: var(--error); font-size: 0.875rem; margin-top: 0.25rem;';
    input.classList.add('error');
    input.parentElement.appendChild(error);
  }

  function clearError(input) {
    input.classList.remove('error');
    const error = input.parentElement.querySelector('.form-error');
    if (error) error.remove();
  }

  function showFormSuccess(form) {
    const button = form.querySelector('button[type="submit"]');
    if (button) {
      const originalText = button.textContent;
      button.textContent = '✓ Verzonden!';
      button.disabled = true;
      setTimeout(() => {
        button.textContent = originalText;
        button.disabled = false;
        form.reset();
      }, 3000);
    }
  }

  // ========== Analytics ==========
  function trackEvent(category, action, label = null) {
    if (typeof gtag !== 'undefined') {
      gtag('event', action, { event_category: category, event_label: label });
    }
    console.log('Track Event:', { category, action, label });
  }

  // ========== Utilities ==========
  function throttle(func, limit) {
    let inThrottle;
    return function () {
      if (!inThrottle) {
        func.apply(this, arguments);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  // ========== Lazy-load images (optional) ==========
  function initLazyLoading() {
    const images = document.querySelectorAll('img[data-src]');
    if (!images.length) return;
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute('data-src');
          imageObserver.unobserve(img);
        }
      });
    });
    images.forEach((img) => imageObserver.observe(img));
  }

  // ========== Simple AOS ==========
  function initAnimations() {
    const animateElements = document.querySelectorAll('[data-aos]');
    if (!animateElements.length) return;
    const animateObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate');
            animateObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    animateElements.forEach((el) => animateObserver.observe(el));
  }

  // ========== Misc ==========
  function setCurrentYear() {
    if (elements.yearSpan) elements.yearSpan.textContent = new Date().getFullYear();
  }

  function initAccessibility() {
    const focusable = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Tab' && elements.chatPanel?.classList.contains('open')) {
        const nodes = elements.chatPanel.querySelectorAll(focusable);
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first) { last.focus(); e.preventDefault(); }
        } else {
          if (document.activeElement === last) { first.focus(); e.preventDefault(); }
        }
      }
    });
  }

  // ========== Initialize ==========
  function init() {
    initNavigation();
    initSmoothScroll();
    initHeaderScroll();
    initChatWidget();
    initContactForm();
    initLazyLoading();
    initAnimations();
    initAccessibility();
    setCurrentYear();
    console.log('BroedersAI website initialized successfully');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // Public API
  window.BroedersAI = { openChat, closeChat, trackEvent };
})();
