
// Smooth Navigation System for ConvertX
class SmoothNavigation {
  constructor() {
    this.currentPage = window.location.pathname;
    this.currentPageHash = window.location.hash;
    this.isLoading = false;
    this.mainContent = document.querySelector('.main-content');
    this.navbar = document.querySelector('.navbar');
    this.sidebar = document.querySelector('.sidebar');

    // Initialize smooth navigation
    this.init();
  }

  init() {
    // Initialize navigation system
    this.setupEventListeners();

    // Add smooth scrolling for anchor links
    this.setupSmoothScrolling();

    // Optimize scroll performance
    this.setupScrollOptimization();

    // Setup page transitions
    this.setupPageTransitions();

    // Preload critical resources
    this.preloadCriticalResources();
  }

  /**
   * Setup event listeners
   */
  setupEventListeners() {
    // Handle navigation clicks
    document.addEventListener('click', (e) => {
      const link = e.target.closest('a[href]');
      if (link && this.isInternalLink(link)) {
        e.preventDefault();
        const href = link.getAttribute('href');
        this.navigateTo(href);
      }
    });

    // Handle browser navigation
    window.addEventListener('popstate', () => {
      this.handleNavigation();
    });

    // Handle hash changes
    window.addEventListener('hashchange', () => {
      this.handleHashChange();
    });

    // Handle sidebar collapse/expand
    const sidebarCollapseBtn = document.getElementById('sidebarCollapseBtn');
    if (sidebarCollapseBtn) {
      sidebarCollapseBtn.addEventListener('click', () => {
        this.toggleSidebar();
      });
    }

    // Handle mobile sidebar toggle
    const mobileSidebarToggle = document.getElementById('mobileSidebarToggle');
    if (mobileSidebarToggle) {
      mobileSidebarToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleMobileSidebar();
      });
    }

    // Close mobile sidebar when clicking outside
    document.addEventListener('click', (e) => {
      if (this.sidebar.classList.contains('mobile-show') && 
          !this.sidebar.contains(e.target) && 
          e.target !== mobileSidebarToggle) {
        this.closeMobileSidebar();
      }
    });
  }

  /**
   * Check if a link is internal
   */
  isInternalLink(link) {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#')) return false;

    // Check if it's an absolute URL to the same domain
    if (href.startsWith(window.location.origin)) return true;

    // Check if it's a relative URL
    return !href.startsWith('http') && !href.startsWith('//');
  }

  /**
   * Navigate to a new page
   */
  navigateTo(url) {
    if (this.isLoading) return;
    if (url === window.location.pathname) return;

    this.isLoading = true;
    this.showLoadingState();

    // Add page transition class
    if (this.mainContent) {
      this.mainContent.style.transition = 'opacity 0.2s ease';
      this.mainContent.style.opacity = '0.5';
    }

    // Use requestAnimationFrame for smoother transition
    requestAnimationFrame(() => {
      // Update browser history
      history.pushState({}, '', url);

      // Update current page
      this.currentPage = url;
      this.currentPageHash = window.location.hash;

      // Load page content
      this.loadPageContent(url)
        .finally(() => {
          this.isLoading = false;
          this.hideLoadingState();
          
          // Restore opacity
          if (this.mainContent) {
            this.mainContent.style.opacity = '1';
          }
        });
    });
  }

  /**
   * Handle browser navigation
   */
  handleNavigation() {
    this.currentPage = window.location.pathname;
    this.currentPageHash = window.location.hash;
    this.updateActiveLinks();
    this.updatePageContent();
  }

  /**
   * Handle hash changes
   */
  handleHashChange() {
    this.currentPageHash = window.location.hash;
    this.scrollToHash();
  }

  /**
   * Load page content
   */
  async loadPageContent(url) {
    try {
      // Extract page name for script loading
      const pageName = url.split('/').pop().split('.')[0] || 'index';
      
      // Fetch page content
      const response = await fetch(url);
      if (!response.ok) throw new Error('Page not found');

      const html = await response.text();

      // Parse HTML
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');

      // Extract main content
      const newMainContent = doc.querySelector('.main-content') || doc.querySelector('main') || doc.body;

      // Preserve current scroll position
      const scrollY = window.scrollY;

      // Update content with fade effect
      this.updateMainContent(newMainContent.innerHTML);

      // Update active links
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

      // Re-initialize page-specific functionality
      this.initializePageSpecifics();
      
      // Restore scroll position
      window.scrollTo(0, scrollY);
      
      // Dispatch page load event
      window.dispatchEvent(new CustomEvent('pageLoaded', { detail: { url } }));
      
      // Dispatch page-specific event
      window.dispatchEvent(new CustomEvent(`${pageName}PageLoaded`, { detail: { url } }));

    } catch (error) {
      console.error('Error loading page:', error);
      this.showError('Error loading page. Please try again.');
    }
  }

  /**
   * Update main content with fade effect
   */
  updateMainContent(content) {
    if (!this.mainContent) return;

    // Set initial state
    this.mainContent.style.transition = 'opacity 0.3s ease';
    this.mainContent.style.opacity = '0';
    
    // Use setTimeout to ensure smooth transition
    setTimeout(() => {
      this.mainContent.innerHTML = content;
      
      // Force browser reflow
      void this.mainContent.offsetHeight;
      
      // Fade in
      this.mainContent.style.opacity = '1';
      
      // Re-initialize event listeners for the new content
      this.initializePageSpecifics();
    }, 50);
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
   * Show loading state
   */
  showLoadingState() {
    if (!this.mainContent) return;

    // Add loading class
    this.mainContent.classList.add('loading');

    // Show loading indicator if needed
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.remove('hidden');
    }
  }

  /**
   * Hide loading state
   */
  hideLoadingState() {
    if (!this.mainContent) return;

    // Remove loading class
    this.mainContent.classList.remove('loading');

    // Hide loading indicator
    const loader = document.getElementById('loader');
    if (loader) {
      loader.classList.add('hidden');
    }
  }

  /**
   * Setup smooth scrolling
   */
  setupSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
          });
        }
      });
    });
  }

  /**
   * Setup scroll optimization
   */
  setupScrollOptimization() {
    // Throttle scroll events
    let scrollTimeout;
    window.addEventListener('scroll', () => {
      if (scrollTimeout) {
        window.cancelAnimationFrame(scrollTimeout);
      }

      scrollTimeout = window.requestAnimationFrame(() => {
        this.handleScroll();
      });
    });
  }

  /**
   * Handle scroll events
   */
  handleScroll() {
    // Update navbar scrolled state
    if (window.scrollY > 20) {
      this.navbar?.classList.add('scrolled');
    } else {
      this.navbar?.classList.remove('scrolled');
    }
  }

  /**
   * Setup page transitions
   */
  setupPageTransitions() {
    // Add fade-in animation to elements as they come into view
    const observerOptions = {
      threshold: 0.1,
      rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('fade-in');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Observe all sections and cards
    document.querySelectorAll('section, .glass-panel, .card').forEach(el => {
      observer.observe(el);
    });
  }

  /**
   * Preload critical resources
   */
  preloadCriticalResources() {
    // Preload critical CSS
    const criticalCss = [
      'css/theme.css',
      'css/navbar.css',
      'css/sidebar.css'
    ];

    criticalCss.forEach(css => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = css;
      link.as = 'style';
      document.head.appendChild(link);
    });

    // Preload critical JS
    const criticalJs = [
      'js/main.js',
      'js/smooth-navigation.js'
    ];

    criticalJs.forEach(js => {
      const link = document.createElement('link');
      link.rel = 'preload';
      link.href = js;
      link.as = 'script';
      document.head.appendChild(link);
    });
  }

  /**
   * Toggle sidebar
   */
  toggleSidebar() {
    if (!this.sidebar || !this.mainContent) return;

    this.sidebar.classList.toggle('collapsed');
    this.mainContent.classList.toggle('sidebar-collapsed');

    // Save state to localStorage
    localStorage.setItem('sidebar-collapsed', this.sidebar.classList.contains('collapsed'));
  }

  /**
   * Toggle mobile sidebar
   */
  toggleMobileSidebar() {
    if (!this.sidebar) return;

    this.sidebar.classList.toggle('mobile-show');
  }

  /**
   * Close mobile sidebar
   */
  closeMobileSidebar() {
    if (!this.sidebar) return;

    this.sidebar.classList.remove('mobile-show');
  }

  /**
   * Scroll to hash
   */
  scrollToHash() {
    if (!this.currentPageHash) return;

    const target = document.querySelector(this.currentPageHash);
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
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
    // Initialize drag and drop if upload area exists
    const uploadArea = document.getElementById('uploadArea');
    if (uploadArea) {
      this.initializeDragAndDrop(uploadArea);
    }

    // Initialize any other page-specific functionality
  }

  /**
   * Initialize drag and drop functionality
   */
  initializeDragAndDrop(element) {
    if (!element) return;

    // Prevent default drag behaviors
    ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
      element.addEventListener(eventName, preventDefaults, false);
      document.body.addEventListener(eventName, preventDefaults, false);
    });

    // Highlight drop area when item is dragged over it
    ['dragenter', 'dragover'].forEach(eventName => {
      element.addEventListener(eventName, highlight, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
      element.addEventListener(eventName, unhighlight, false);
    });

    // Handle dropped files
    element.addEventListener('drop', handleDrop, false);

    // Handle file input change
    const fileInput = document.getElementById('fileInput');
    if (fileInput) {
      fileInput.addEventListener('change', handleFileSelect, false);
    }

    // Handle browse link click
    const browseLink = element.querySelector('.browse-link');
    if (browseLink) {
      browseLink.addEventListener('click', (e) => {
        e.preventDefault();
        fileInput?.click();
      });
    }

    // Handle cloud storage buttons
    const cloudButtons = element.querySelectorAll('.btn-cloud');
    cloudButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        handleCloudStorage(button.id);
      });
    });

    function preventDefaults(e) {
      e.preventDefault();
      e.stopPropagation();
    }

    function highlight(e) {
      element.classList.add('highlight');
    }

    function unhighlight(e) {
      element.classList.remove('highlight');
    }

    function handleDrop(e) {
      const dt = e.dataTransfer;
      const files = dt.files;

      handleFiles(files);
    }

    function handleFileSelect(e) {
      const files = e.target.files;
      handleFiles(files);
    }

    function handleFiles(files) {
      // Process files here
      console.log('Files:', files);

      // Show file analysis
      showFileAnalysis(files[0]);
    }

    function handleCloudStorage(buttonId) {
      // Handle cloud storage integration
      console.log('Cloud storage:', buttonId);

      // Show cloud storage options
      showCloudStorageOptions(buttonId);
    }

    function showFileAnalysis(file) {
      // Show file analysis UI
      const analysisCard = document.getElementById('fileAnalysisCard');
      if (analysisCard) {
        analysisCard.style.display = 'block';

        // Update file info
        document.getElementById('analysisFileName').textContent = file.name;
        document.getElementById('analysisFileType').textContent = `${file.type || 'Unknown'} - ${file.name.split('.').pop().toUpperCase()}`;
        document.getElementById('analysisFileSize').textContent = formatFileSize(file.size);

        // Scroll to analysis
        analysisCard.scrollIntoView({ behavior: 'smooth' });
      }
    }

    function showCloudStorageOptions(service) {
      // Show cloud storage options UI
      console.log('Show options for:', service);
    }

    function formatFileSize(bytes) {
      if (bytes === 0) return '0 Bytes';

      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));

      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
  }

  /**
   * Show error message
   */
  showError(message) {
    // Create error element
    const errorElement = document.createElement('div');
    errorElement.className = 'error-message';
    errorElement.textContent = message;

    // Add to document
    document.body.appendChild(errorElement);

    // Animate in
    setTimeout(() => errorElement.classList.add('show'), 10);

    // Auto remove after 5 seconds
    setTimeout(() => {
      errorElement.classList.remove('show');
      setTimeout(() => errorElement.remove(), 300);
    }, 5000);
  }

  /**
   * Update page content
   */
  updatePageContent() {
    // Update page-specific content based on current page
    const pageType = this.getPageType();

    switch (pageType) {
      case 'dashboard':
        this.updateDashboardContent();
        break;
      case 'ai-enhance':
        this.updateAIEnhanceContent();
        break;
      // Add more cases for other page types
      default:
        this.updateDefaultContent();
    }
  }

  /**
   * Get current page type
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
    return 'default';
  }

  /**
   * Update dashboard content
   */
  updateDashboardContent() {
    // Load dashboard-specific data
    console.log('Updating dashboard content');
  }

  /**
   * Update AI enhance content
   */
  updateAIEnhanceContent() {
    // Load AI enhance-specific data
    console.log('Updating AI enhance content');
  }

  /**
   * Update default content
   */
  updateDefaultContent() {
    // Load default page data
    console.log('Updating default content');
  }
}

// Initialize smooth navigation when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  window.smoothNavigation = new SmoothNavigation();
});
