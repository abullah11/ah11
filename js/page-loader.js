
// Page Loader for ConvertX
class PageLoader {
  constructor() {
    this.currentPage = window.location.pathname;
    this.currentPageHash = window.location.hash;
    this.navLinks = document.querySelectorAll('.nav-links');
    this.sidebarMenu = document.getElementById('sidebarMenu');
    this.mainContent = document.getElementById('mainContent');
    this.navLinksContainer = document.getElementById('navLinks');
    this.activePageClass = 'active';

    // Initialize page loader
    this.init();
  }

  init() {
    // Load navigation
    this.loadNavigation();

    // Load sidebar
    this.loadSidebar();

    // Load page content
    this.loadPageContent();

    // Handle browser navigation
    window.addEventListener('popstate', () => {
      this.currentPage = window.location.pathname;
      this.currentPageHash = window.location.hash;
      this.loadPageContent();
    });

    // Handle hash changes
    window.addEventListener('hashchange', () => {
      this.currentPageHash = window.location.hash;
      this.updateActiveLinks();
    });
    
    // Initialize smooth navigation
    if (typeof SmoothNavigation !== 'undefined') {
      this.smoothNavigation = new SmoothNavigation();
    }
  }

  /**
   * Load navigation menu based on current page
   */
  loadNavigation() {
    // Navigation items based on page type
    const navItems = {
      'index': [
        { text: 'Convert', href: 'index.html', active: true },
        { text: 'AI Enhance', href: 'pages/ai-enhance.html' },
        { text: 'Tools', href: '#', hasDropdown: true, dropdown: [
          { text: 'Video Converter', href: 'index.html?type=video', icon: 'ph-video-camera' },
          { text: 'Audio Converter', href: 'index.html?type=audio', icon: 'ph-music-notes' },
          { text: 'Image Converter', href: 'index.html?type=image', icon: 'ph-image' },
          { text: 'Batch Convert', href: 'index.html?type=batch', icon: 'ph-folders' }
        ]},
        { text: 'Pricing', href: 'pages/pricing.html' },
        { text: 'API', href: 'pages/api.html' },
        { text: 'Dashboard', href: 'pages/dashboard.html' }
      ],
      'dashboard': [
        { text: 'Convert', href: '../index.html' },
        { text: 'AI Enhance', href: 'ai-enhance.html' },
        { text: 'Tools', href: '#', hasDropdown: true, dropdown: [
          { text: 'Video Converter', href: '../index.html?type=video', icon: 'ph-video-camera' },
          { text: 'Audio Converter', href: '../index.html?type=audio', icon: 'ph-music-notes' },
          { text: 'Image Converter', href: '../index.html?type=image', icon: 'ph-image' },
          { text: 'Batch Convert', href: '../index.html?type=batch', icon: 'ph-folders' }
        ]},
        { text: 'Pricing', href: 'pricing.html' },
        { text: 'API', href: 'api.html' },
        { text: 'Dashboard', href: 'dashboard.html', active: true }
      ],
      'default': [
        { text: 'Convert', href: '../index.html' },
        { text: 'AI Enhance', href: 'ai-enhance.html' },
        { text: 'Tools', href: '#', hasDropdown: true, dropdown: [
          { text: 'Video Converter', href: '../index.html?type=video', icon: 'ph-video-camera' },
          { text: 'Audio Converter', href: '../index.html?type=audio', icon: 'ph-music-notes' },
          { text: 'Image Converter', href: '../index.html?type=image', icon: 'ph-image' },
          { text: 'Batch Convert', href: '../index.html?type=batch', icon: 'ph-folders' }
        ]},
        { text: 'Pricing', href: 'pricing.html' },
        { text: 'API', href: 'api.html' },
        { text: 'Dashboard', href: 'dashboard.html' }
      ]
    };

    // Determine current page type
    const pageType = this.getPageType();
    const items = navItems[pageType] || navItems['default'];

    // Build navigation HTML
    let navHTML = '';
    items.forEach(item => {
      if (item.hasDropdown) {
        navHTML += `
          <li class="dropdown ${item.active ? 'active' : ''}">
            <button class="dropbtn">${item.text} <i class="ph ph-caret-down"></i></button>
            <div class="dropdown-content">
              <div class="row">
                <div class="column">
                  <h3>${item.text}</h3>
                  ${item.dropdown.map(subItem => `
                    <a href="${subItem.href}"><i class="ph ${subItem.icon}"></i> ${subItem.text}</a>
                  `).join('')}
                </div>
              </div>
            </div>
          </li>
        `;
      } else {
        navHTML += `
          <li class="${item.active ? 'active' : ''}">
            <a href="${item.href}">${item.text}</a>
          </li>
        `;
      }
    });

    // Add to navigation
    if (this.navLinksContainer) {
      this.navLinksContainer.innerHTML = navHTML;
    }

    // Add event listeners to navigation links
    this.addNavigationListeners();
  }

  /**
   * Load sidebar menu based on current page
   */
  loadSidebar() {
    // Sidebar items
    const sidebarItems = [
      { 
        text: 'Dashboard', 
        href: 'dashboard.html', 
        icon: 'ph-layout',
        active: this.currentPage.includes('dashboard.html')
      },
      { 
        text: 'Convert', 
        href: '#', 
        icon: 'ph-arrows-left-right',
        hasSubmenu: true,
        submenu: [
          { text: 'Video Converter', href: '../index.html?type=video' },
          { text: 'Audio Converter', href: '../index.html?type=audio' },
          { text: 'Image Converter', href: '../index.html?type=image' }
        ],
        expanded: this.currentPage.includes('index.html')
      },
      { 
        text: 'AI Video', 
        href: 'ai-enhance.html#video', 
        icon: 'ph-video-camera',
        badge: 'New'
      },
      { 
        text: 'AI Audio', 
        href: 'ai-enhance.html#audio', 
        icon: 'ph-microphone-stage',
        badge: 'New'
      },
      { 
        text: 'AI Image', 
        href: 'ai-enhance.html#image', 
        icon: 'ph-image',
        badge: 'New'
      },
      { 
        text: 'History', 
        href: 'history.html', 
        icon: 'ph-clock-counter-clockwise',
        badge: '12'
      },
      { 
        text: 'API Keys', 
        href: 'api-keys.html', 
        icon: 'ph-key'
      },
      { 
        text: 'Settings', 
        href: 'settings.html', 
        icon: 'ph-gear'
      }
    ];

    // Build sidebar HTML
    let sidebarHTML = '';
    sidebarItems.forEach(item => {
      if (item.hasSubmenu) {
        sidebarHTML += `
          <li class="${item.expanded ? 'expanded' : ''}">
            <a href="#" class="submenu-toggle">
              <i class="ph ${item.icon}"></i>
              <span>${item.text}</span>
              <i class="ph ph-caret-down submenu-toggle-icon"></i>
            </a>
            <ul class="submenu">
              ${item.submenu.map(subItem => `
                <li><a href="${subItem.href}">${subItem.text}</a></li>
              `).join('')}
            </ul>
          </li>
        `;
      } else {
        sidebarHTML += `
          <li ${item.active ? 'class="active"' : ''}>
            <a href="${item.href}">
              <i class="ph ${item.icon}"></i>
              <span>${item.text}</span>
              ${item.badge ? `<span class="badge ${item.badge === 'New' ? 'badge-new' : ''}">${item.badge}</span>` : ''}
            </a>
          </li>
        `;
      }
    });

    // Add to sidebar
    if (this.sidebarMenu) {
      this.sidebarMenu.innerHTML = sidebarHTML;
    }

    // Add event listeners to sidebar items
    this.addSidebarListeners();
  }

  /**
   * Load page content based on current page
   */
  async loadPageContent() {
    // Show loading state
    this.showLoadingState();

    // Get page path
    const pagePath = this.getPagePath();
    
    // Extract page name for script loading
    const pageName = pagePath.split('/').pop().split('.')[0] || 'index';
    
    // Preserve current scroll position
    const scrollY = window.scrollY;

    // Load page content
    try {
      const response = await fetch(pagePath);
      if (!response.ok) {
        throw new Error('Page not found');
      }

      const html = await response.text();

      // Extract main content from the page
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      const pageContent = doc.querySelector('main') || doc.querySelector('.content-container') || doc.body;

      // Update main content with fade effect
      this.updateMainContent(pageContent.innerHTML);

      // Update active states
      this.updateActiveLinks();

      // Update page title
      const newTitle = doc.title;
      if (newTitle) document.title = newTitle;

      // Remove all page-specific scripts
      document.querySelectorAll('script[data-page-script]').forEach(script => {
        script.remove();
      });

      // Load page-specific scripts
      const pageScripts = doc.querySelectorAll(`script[src*="${pageName}.js"]`);
      
      if (pageScripts.length > 0) {
        // Load scripts in sequence
        for (const script of pageScripts) {
          await this.loadScript(script.src, true);
        }
      } else if (pageName !== 'index') {
        // Try loading a generic page script
        await this.loadScript(`../js/${pageName}.js`, true);
      }

      // Hide loading state
      this.hideLoadingState();

      // Initialize page-specific functionality
      this.initializePageSpecifics();
      
      // Restore scroll position
      window.scrollTo(0, scrollY);
      
      // Dispatch page load event
      window.dispatchEvent(new CustomEvent('pageLoaded', { detail: { url: pagePath } }));
      
      // Dispatch page-specific event
      window.dispatchEvent(new CustomEvent(`${pageName}PageLoaded`, { detail: { url: pagePath } }));
    } catch (error) {
      console.error('Error loading page:', error);
      this.showError('Error loading page content. Please try again.');
      this.hideLoadingState();
    }
  }

  /**
   * Get the current page type
   */
  getPageType() {
    if (this.currentPage.includes('dashboard')) return 'dashboard';
    if (this.currentPage.includes('ai-enhance')) return 'ai-enhance';
    if (this.currentPage.includes('pricing')) return 'pricing';
    if (this.currentPage.includes('api')) return 'api';
    if (this.currentPage.includes('tools')) return 'tools';
    if (this.currentPage.includes('history')) return 'history';
    if (this.currentPage.includes('settings')) return 'settings';
    if (this.currentPage.includes('login') || this.currentPage.includes('register')) return 'auth';
    return 'index';
  }

  /**
   * Get the page path for loading
   */
  getPagePath() {
    // For now, we'll use the current page
    // In a real application, this would be an API endpoint
    return this.currentPage;
  }

  /**
   * Show loading state
   */
  showLoadingState() {
    this.mainContent.style.opacity = '0.5';
    // Add loading spinner if needed
  }

  /**
   * Hide loading state
   */
  hideLoadingState() {
    this.mainContent.style.opacity = '1';
  }

  /**
   * Update main content with fade effect
   */
  updateMainContent(content) {
    if (!this.mainContent) return;

    // Fade out
    this.mainContent.style.opacity = '0';

    // Update content after fade out
    setTimeout(() => {
      this.mainContent.innerHTML = content;
      // Fade in
      this.mainContent.style.opacity = '1';

      // Re-initialize event listeners for the new content
      this.initializePageSpecifics();
    }, 300);
  }

  /**
   * Update active states for navigation links
   */
  updateActiveLinks() {
    // Update navigation active states
    const navLinks = document.querySelectorAll('.nav-links a, .nav-links .dropbtn');
    navLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && this.currentPage.includes(href)) {
        link.closest('li')?.classList.add('active');
      } else {
        link.closest('li')?.classList.remove('active');
      }
    });

    // Update sidebar active states
    const sidebarLinks = document.querySelectorAll('.sidebar-menu a');
    sidebarLinks.forEach(link => {
      const href = link.getAttribute('href');
      if (href && this.currentPage.includes(href)) {
        link.closest('li')?.classList.add('active');
      } else {
        link.closest('li')?.classList.remove('active');
      }
    });
  }

  /**
   * Add event listeners to navigation links
   */
  addNavigationListeners() {
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const href = link.getAttribute('href');
        if (href && !href.startsWith('#')) {
          this.navigateToPage(href);
        }
      });
    });

    // Handle dropdowns
    const dropdowns = document.querySelectorAll('.dropdown');
    dropdowns.forEach(dropdown => {
      const button = dropdown.querySelector('.dropbtn');
      button.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        dropdown.classList.toggle('active');
      });
    });
  }

  /**
   * Add event listeners to sidebar items
   */
  addSidebarListeners() {
    const submenuToggles = document.querySelectorAll('.submenu-toggle');
    submenuToggles.forEach(toggle => {
      toggle.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();

        const parentLi = toggle.closest('li');
        parentLi.classList.toggle('expanded');
      });
    });

    const sidebarLinks = document.querySelectorAll('.sidebar-menu a:not(.submenu-toggle)');
    sidebarLinks.forEach(link => {
      link.addEventListener('click', (e) => {
        if (!link.classList.contains('submenu-toggle')) {
          e.preventDefault();
          const href = link.getAttribute('href');
          if (href && !href.startsWith('#')) {
            this.navigateToPage(href);
          }
        }
      });
    });
  }

  /**
   * Navigate to a new page
   */
  navigateToPage(href) {
    // Update URL without reloading
    history.pushState({}, '', href);

    // Update current page
    this.currentPage = href;

    // Load new page content
    this.loadPageContent();
  }

  /**
   * Load a script asynchronously
   */
  async loadScript(url, isPageScript = false) {
    return new Promise((resolve, reject) => {
      // Check if script is already loaded
      const existingScript = document.querySelector(`script[src="${url}"]`);
      if (existingScript) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = url;
      script.async = true;
      
      if (isPageScript) {
        script.setAttribute('data-page-script', 'true');
      }

      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Failed to load script: ${url}`));

      document.body.appendChild(script);
    });
  }

  /**
   * Initialize page-specific functionality
   */
  initializePageSpecifics() {
    // Initialize tooltips
    this.initializeTooltips();

    // Initialize modals
    this.initializeModals();

    // Initialize charts if needed
    if (this.currentPage.includes('dashboard')) {
      this.initializeCharts();
    }

    // Initialize form validation
    this.initializeFormValidation();

    // Initialize any other page-specific features
  }

  /**
   * Initialize tooltips
   */
  initializeTooltips() {
    // Add tooltip functionality
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    tooltipElements.forEach(element => {
      const tooltip = document.createElement('div');
      tooltip.className = 'tooltip';
      tooltip.textContent = element.getAttribute('data-tooltip');
      document.body.appendChild(tooltip);

      element.addEventListener('mouseenter', (e) => {
        const rect = element.getBoundingClientRect();
        tooltip.style.left = `${rect.left + rect.width / 2 - tooltip.offsetWidth / 2}px`;
        tooltip.style.top = `${rect.bottom + 10}px`;
        tooltip.classList.add('visible');
      });

      element.addEventListener('mouseleave', () => {
        tooltip.classList.remove('visible');
      });
    });
  }

  /**
   * Initialize modals
   */
  initializeModals() {
    const modalTriggers = document.querySelectorAll('[data-modal]');
    modalTriggers.forEach(trigger => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        const modalId = trigger.getAttribute('data-modal');
        const modal = document.getElementById(modalId);
        if (modal) {
          modal.classList.add('visible');
          document.body.style.overflow = 'hidden';
        }
      });
    });

    const modalCloses = document.querySelectorAll('.modal-close, .modal-bg');
    modalCloses.forEach(close => {
      close.addEventListener('click', () => {
        const modal = close.closest('.modal');
        if (modal) {
          modal.classList.remove('visible');
          document.body.style.overflow = '';
        }
      });
    });
  }

  /**
   * Initialize charts for dashboard
   */
  initializeCharts() {
    // Check if Chart.js is loaded
    if (typeof Chart === 'undefined') {
      // Load Chart.js if not already loaded
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/chart.js';
      script.onload = () => this.createCharts();
      document.head.appendChild(script);
    } else {
      this.createCharts();
    }
  }

  /**
   * Create charts for dashboard
   */
  createCharts() {
    // Conversions Trend Chart
    const lineCtx = document.getElementById('conversionsTrendChart');
    if (lineCtx) {
      const gradient = lineCtx.getContext('2d').createLinearGradient(0, 0, 0, 300);
      gradient.addColorStop(0, 'rgba(230, 81, 0, 0.35)');
      gradient.addColorStop(1, 'rgba(230, 81, 0, 0.0)');

      new Chart(lineCtx, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
          datasets: [{
            label: 'Conversions',
            data: [120, 180, 150, 240, 290, 210, 310, 380, 340, 420],
            borderColor: '#E65100',
            borderWidth: 3,
            backgroundColor: gradient,
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#E65100',
            pointHoverRadius: 7,
            shadowColor: 'rgba(230, 81, 0, 0.5)',
            shadowBlur: 10
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            }
          },
          scales: {
            x: {
              grid: {
                color: 'rgba(255, 255, 255, 0.04)'
              }
            },
            y: {
              grid: {
                color: 'rgba(255, 255, 255, 0.04)'
              },
              ticks: {
                stepSize: 100
              }
            }
          }
        }
      });
    }

    // Files by Type Chart
    const donutCtx = document.getElementById('filesTypeChart');
    if (donutCtx) {
      new Chart(donutCtx, {
        type: 'doughnut',
        data: {
          labels: ['Video', 'Audio', 'Image'],
          datasets: [{
            data: [45, 30, 25],
            backgroundColor: [
              '#E65100', // Video (Orange)
              '#0088ff', // Audio (Blue)
              '#10b981'  // Image (Green)
            ],
            borderColor: '#0d0e15',
            borderWidth: 3,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                boxWidth: 12,
                padding: 15,
                color: '#a0a5c0'
              }
            }
          },
          cutout: '70%'
        }
      });
    }
  }

  /**
   * Initialize form validation
   */
  initializeFormValidation() {
    const forms = document.querySelectorAll('form[data-validate]');
    forms.forEach(form => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validate form
        let isValid = true;
        const requiredFields = form.querySelectorAll('[required]');

        requiredFields.forEach(field => {
          if (!field.value.trim()) {
            isValid = false;
            field.classList.add('error');
          } else {
            field.classList.remove('error');
          }
        });

        if (isValid) {
          // Form is valid, submit
          form.submit();
        } else {
          // Show error message
          this.showError('Please fill in all required fields');
        }
      });
    });
  }

  /**
   * Show error message
   */
  showError(message) {
    const errorContainer = document.createElement('div');
    errorContainer.className = 'error-message';
    errorContainer.textContent = message;

    document.body.appendChild(errorContainer);

    // Animate in
    setTimeout(() => errorContainer.classList.add('visible'), 10);

    // Auto remove after 3 seconds
    setTimeout(() => {
      errorContainer.classList.remove('visible');
      setTimeout(() => errorContainer.remove(), 300);
    }, 3000);
  }
}

// Initialize page loader when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new PageLoader();
});
