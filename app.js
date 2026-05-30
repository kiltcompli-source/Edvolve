/* ==========================================
   MAIN ROUTER & STATE CONTROLLER (app.js)
   ========================================== */

// Import interactive sub-modules
import { initNeuralNetwork } from './neural-network.js';
import { initOnboarding } from './onboarding.js';
import { initQuiz } from './quiz-viewer.js';
import { initTrace } from './comprehension-trace.js';
import { initTutor } from './tutor.js';
import { initStudyGroup } from './study-group.js';
import { initCourseUpload } from './course-upload.js';

// Global state
export const state = {
  theme: 'dark', // 'dark' (primary) or 'light' (secondary)
  currentScreen: 'landing',
  user: {
    name: 'Alex Mwangi',
    style: 'Visual & Example-based',
    startingCourse: 'ML Fundamentals'
  }
};

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialise Routing
  initRouting();

  // 2. Initialise Global UI Controls
  initUIControls();

  // 3. Initialise All Modules
  initNeuralNetwork();
  initOnboarding();
  initQuiz();
  initTrace();
  initTutor();
  initStudyGroup();
  initCourseUpload();
});

// SPA Routing Logic
function initRouting() {
  const handleRouting = () => {
    let hash = window.location.hash.replace('#', '') || 'landing';
    
    // Validate hash, fallback if invalid
    const validScreens = [
      'landing', 'onboarding', 'dashboard', 'library', 'lesson', 
      'quiz', 'trace', 'tutor', 'groups', 'progress', 'admin', 
      'grouping', 'upload'
    ];
    if (!validScreens.includes(hash)) {
      hash = 'landing';
    }

    state.currentScreen = hash;
    navigateToScreen(hash);
  };

  window.addEventListener('hashchange', handleRouting);
  // Trigger initial routing
  handleRouting();
}

function navigateToScreen(screenId) {
  // Hide Design System Overlay if showing
  document.getElementById('design-system-overlay').classList.remove('active');
  document.getElementById('design-system-toggle').classList.remove('active');

  // Deactivate all screen containers
  const screens = document.querySelectorAll('.screen-container');
  screens.forEach(s => s.classList.remove('active'));

  // Deactivate all sidebar links
  const links = document.querySelectorAll('.sidebar-link');
  links.forEach(l => l.classList.remove('active'));

  // Activate targets
  const targetScreen = document.getElementById(`screen-${screenId}`);
  if (targetScreen) {
    targetScreen.classList.add('active');
    
    // Auto-scroll main window back to top on navigation
    document.getElementById('showcase-content-wrapper').scrollTop = 0;
  }

  const targetLink = document.querySelector(`.sidebar-link[data-screen="${screenId}"]`);
  if (targetLink) {
    targetLink.classList.add('active');
  }

  // Trigger page-specific re-initialisations if needed
  dispatchScreenEvent(screenId);
}

function dispatchScreenEvent(screenId) {
  const event = new CustomEvent('screenEnter', { detail: { screen: screenId } });
  document.dispatchEvent(event);
}

// Global UI controls (Sidebar, Theme, Design System Overlay)
function initUIControls() {
  const body = document.body;
  const themeToggle = document.getElementById('theme-toggle');
  const themeText = document.getElementById('theme-text');
  const iconSun = themeToggle.querySelector('.icon-sun');
  const iconMoon = themeToggle.querySelector('.icon-moon');

  // Theme Toggler
  themeToggle.addEventListener('click', () => {
    if (body.classList.contains('dark-theme')) {
      // Switch to Light Mode
      body.classList.remove('dark-theme');
      body.classList.add('light-theme');
      state.theme = 'light';
      themeText.textContent = 'Dark Mode';
      iconSun.style.display = 'block';
      iconMoon.style.display = 'none';
    } else {
      // Switch to Dark Mode
      body.classList.remove('light-theme');
      body.classList.add('dark-theme');
      state.theme = 'dark';
      themeText.textContent = 'Light Mode';
      iconSun.style.display = 'none';
      iconMoon.style.display = 'block';
    }
  });

  // Design System Toggle Overlay
  const dsToggle = document.getElementById('design-system-toggle');
  const dsOverlay = document.getElementById('design-system-overlay');
  const contentWrapper = document.getElementById('showcase-content-wrapper');

  dsToggle.addEventListener('click', () => {
    if (dsOverlay.classList.contains('active')) {
      // Deactivate Design System Mode
      dsOverlay.classList.remove('active');
      dsToggle.classList.remove('active');
      navigateToScreen(state.currentScreen);
    } else {
      // Activate Design System Mode
      // Hide active screen
      const activeScreen = document.querySelector('.screen-container.active');
      if (activeScreen) activeScreen.classList.remove('active');

      dsOverlay.classList.add('active');
      dsToggle.classList.add('active');
      contentWrapper.scrollTop = 0;
    }
  });

  // Sidebar mobile collapse triggers
  const sidebar = document.getElementById('showcase-sidebar');
  const sidebarToggle = document.getElementById('sidebar-toggle-btn');
  
  sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('collapsed');
  });

  // Marketing Hamburger Menu
  document.addEventListener('click', (e) => {
    const hamburger = e.target.closest('.landing-hamburger-menu');
    if (hamburger) {
      const navLinks = document.querySelector('.landing-nav-links');
      if (navLinks) {
        navLinks.classList.toggle('mobile-open');
      }
    }
  });

  // FAQ Accordion Trigger
  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('.faq-trigger');
    if (trigger) {
      const faqItem = trigger.closest('.faq-item');
      if (faqItem) {
        faqItem.classList.toggle('active');
      }
    }
  });

  // Global triggers for onboarding buttons
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-onboarding-trigger')) {
      window.location.hash = '#onboarding';
    }
  });

  // Render Daily Activity Grid on Progress Page
  document.addEventListener('screenEnter', (e) => {
    if (e.detail.screen === 'progress') {
      renderActivityGrid();
    }
  });
}

function renderActivityGrid() {
  const host = document.getElementById('streak-grid-host');
  if (!host) return;

  host.innerHTML = '';
  // Generate 98 squares (14 columns x 7 rows)
  for (let i = 0; i < 98; i++) {
    const sq = document.createElement('div');
    sq.className = 'streak-day-square';
    
    // Distribute level classes (random mock values)
    const rand = Math.random();
    let level = 0;
    if (rand > 0.8) level = 3; // Dark green
    else if (rand > 0.6) level = 2; // Mid green
    else if (rand > 0.3) level = 1; // Light green
    
    sq.classList.add(`level-${level}`);
    host.appendChild(sq);
  }
}

