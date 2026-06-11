
// Main JavaScript file for ConvertX
document.addEventListener('DOMContentLoaded', () => {
  // Initialize all components
  initializeNavigation();
  initializeTheme();
  initializeSidebar();
  initializeAnimations();
});

/**
 * Initialize navigation system
 */
function initializeNavigation() {
  // Handle active states for navigation links
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-links a, .sidebar-menu a');

  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href && currentPath.includes(href)) {
      // Add active class to the parent li element
      const parentLi = link.closest('li');
      if (parentLi) {
        parentLi.classList.add('active');
      }
    }
  });

  // Smooth scroll for anchor links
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
 * Initialize theme and UI settings
 */
function initializeTheme() {
  // Check for saved theme preference
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.body.classList.add(savedTheme);

  // Theme toggle button (if exists)
  const themeToggle = document.getElementById('themeToggle');
  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('light-theme');
      const isLight = document.body.classList.contains('light-theme');
      localStorage.setItem('theme', isLight ? 'light' : 'dark');
    });
  }
}

/**
 * Initialize sidebar functionality
 */
function initializeSidebar() {
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('mobileSidebarToggle');
  const sidebarCollapseBtn = document.getElementById('sidebarCollapseBtn');

  if (!sidebar) return;

  // Restore sidebar state
  const isCollapsed = localStorage.getItem('sidebar-collapsed') === 'true';
  if (isCollapsed) {
    sidebar.classList.add('collapsed');
    document.querySelector('.main-content')?.classList.add('sidebar-collapsed');
  }

  // Sidebar collapse button
  if (sidebarCollapseBtn) {
    sidebarCollapseBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      document.querySelector('.main-content')?.classList.toggle('sidebar-collapsed');
      localStorage.setItem('sidebar-collapsed', sidebar.classList.contains('collapsed'));
    });
  }

  // Mobile sidebar toggle
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('mobile-show');
    });

    // Close mobile sidebar when clicking outside
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('mobile-show') && 
          !sidebar.contains(e.target) && 
          e.target !== sidebarToggle) {
        sidebar.classList.remove('mobile-show');
      }
    });
  }

  // Submenu toggles
  const submenuToggles = document.querySelectorAll('.submenu-toggle');
  submenuToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();

      // If sidebar is collapsed, expand it first
      if (sidebar.classList.contains('collapsed')) {
        sidebar.classList.remove('collapsed');
        document.querySelector('.main-content')?.classList.remove('sidebar-collapsed');
        localStorage.setItem('sidebar-collapsed', 'false');
      }

      const parentLi = toggle.closest('li');
      parentLi.classList.toggle('expanded');
    });
  });
}

/**
 * Initialize animations and transitions
 */
function initializeAnimations() {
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
 * Utility function to format file sizes
 */
function formatFileSize(bytes) {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Initialize user management system
 */
function initializeUserManagement() {
  // Check if user is logged in
  const currentUser = localStorage.getItem('currentUser');
  
  if (!currentUser) {
    // Not logged in, redirect to login page
    const currentPath = window.location.pathname;
    if (!currentPath.includes('login.html') && !currentPath.includes('register.html')) {
      window.location.href = 'pages/login.html';
    }
    return null;
  }
  
  return JSON.parse(currentUser);
}

/**
 * User login function
 */
function loginUser(userData) {
  localStorage.setItem('currentUser', JSON.stringify(userData));
  
  // Add to users array if not exists
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const userExists = users.some(u => u.email === userData.email);
  
  if (!userExists) {
    users.push({
      id: Date.now().toString(),
      name: userData.name,
      email: userData.email,
      role: userData.role || 'user',
      status: 'active',
      createdAt: new Date().toISOString()
    });
    localStorage.setItem('users', JSON.stringify(users));
  }
  
  return userData;
}

/**
 * User logout function
 */
function logoutUser() {
  localStorage.removeItem('currentUser');
  window.location.href = 'pages/login.html';
}

/**
 * Get current user
 */
function getCurrentUser() {
  const user = localStorage.getItem('currentUser');
  return user ? JSON.parse(user) : null;
}

/**
 * Check user permissions
 */
function checkUserPermission(requiredRole) {
  const user = getCurrentUser();
  if (!user) return false;
  
  const roleHierarchy = {
    'user': 1,
    'supervisor': 2,
    'manager': 3,
    'admin': 4
  };
  
  return roleHierarchy[user.role] >= roleHierarchy[requiredRole];
}

/**
 * Utility function to show notifications
 */
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-icon">
      <i class="ph ${type === 'success' ? 'ph-check-circle' : type === 'error' ? 'ph-x-circle' : 'ph-info'}"></i>
    </div>
    <div class="notification-message">${message}</div>
  `;
  
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.style.opacity = '1';
    notification.style.transform = 'translateY(0)';
  }, 10);
  
  // Auto remove after 3 seconds
  setTimeout(() => {
    notification.style.opacity = '0';
    notification.style.transform = 'translateY(-20px)';
    setTimeout(() => {
      if (notification.parentNode) {
        document.body.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

/**
 * Debounce function to limit how often a function can be called
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}
