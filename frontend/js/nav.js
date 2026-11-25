/**
 * nav.js - Mobile Navigation & Hamburger Menu Controller
 * SignNodeTogether
 */

(function initMobileNav() {
  function setup() {
    const nav = document.querySelector('.navbar');
    if (!nav) return;

    // Check if hamburger button already exists in DOM, else create one
    let hamburger = nav.querySelector('.navbar-hamburger');
    if (!hamburger) {
      hamburger = document.createElement('button');
      hamburger.className = 'navbar-hamburger';
      hamburger.setAttribute('aria-label', 'Toggle menu');
      hamburger.setAttribute('aria-expanded', 'false');
      hamburger.innerHTML = '<span></span><span></span><span></span>';
      nav.appendChild(hamburger);
    }

    // Check if mobile overlay exists
    let overlay = document.querySelector('.mobile-nav-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'mobile-nav-overlay';
      document.body.appendChild(overlay);
    }

    // Check if mobile menu exists
    let mobileMenu = document.querySelector('.mobile-menu');
    if (!mobileMenu) {
      mobileMenu = document.createElement('div');
      mobileMenu.className = 'mobile-menu';

      // Clone links from desktop navbar
      const linksContainer = nav.querySelector('.navbar-links');
      const rightContainer = nav.querySelector('.navbar-right');

      let linksHtml = '';
      if (linksContainer) {
        linksHtml = `<div class="mobile-menu-links">${linksContainer.innerHTML}</div>`;
      }

      let actionsHtml = '';
      if (rightContainer) {
        actionsHtml = `<div class="mobile-menu-actions">${rightContainer.innerHTML}</div>`;
      }

      mobileMenu.innerHTML = linksHtml + actionsHtml;
      document.body.appendChild(mobileMenu);
    }

    function toggleMenu(forceClose = false) {
      const isOpen = forceClose ? false : !mobileMenu.classList.contains('open');
      mobileMenu.classList.toggle('open', isOpen);
      overlay.classList.toggle('open', isOpen);
      hamburger.classList.toggle('active', isOpen);
      hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      document.body.style.overflow = isOpen ? 'hidden' : '';
    }

    // Hamburger button click
    hamburger.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    // Overlay click closes menu
    overlay.addEventListener('click', () => {
      toggleMenu(true);
    });

    // Close when clicking any link inside mobile menu
    mobileMenu.querySelectorAll('a, button:not(.navbar-hamburger)').forEach(link => {
      link.addEventListener('click', () => {
        toggleMenu(true);
      });
    });

    // Escape key closes menu
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
        toggleMenu(true);
      }
    });

    // Close menu when window resizes past mobile breakpoint
    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && mobileMenu.classList.contains('open')) {
        toggleMenu(true);
      }
    });
    // Check High-Contrast setting
    if (localStorage.getItem('snt_high_contrast') === 'true') {
      document.body.classList.add('high-contrast');
    }

    // Update user profile representation in navbar if logged in
    const userName = localStorage.getItem('snt_fullname');
    const userTier = localStorage.getItem('snt_tier');
    if (userName) {
      const initials = userName.trim().split(/\s+/).map(w => w[0].toUpperCase()).join('').slice(0, 2);
      document.querySelectorAll('.nav-user-name').forEach(el => el.textContent = userName);
      document.querySelectorAll('.nav-avatar').forEach(el => el.textContent = initials);
      if (userTier) {
        document.querySelectorAll('.nav-user-tier').forEach(el => el.textContent = userTier);
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setup);
  } else {
    setup();
  }
})();
