document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.getElementById('sidebar');
  const mainContent = document.querySelector('.main-content');
  const collapseBtn = document.getElementById('sidebarCollapseBtn');
  const mobileToggleBtn = document.getElementById('mobileSidebarToggle');
  
  // Restore sidebar state from localStorage
  const isCollapsed = localStorage.getItem('sidebar-collapsed') === 'true';
  if (isCollapsed && sidebar && mainContent) {
    sidebar.classList.add('collapsed');
    mainContent.classList.add('sidebar-collapsed');
  }

  // Toggle Collapse on click
  if (collapseBtn && sidebar && mainContent) {
    collapseBtn.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      mainContent.classList.toggle('sidebar-collapsed');
      localStorage.setItem('sidebar-collapsed', sidebar.classList.contains('collapsed'));
    });
  }

  // Mobile sidebar show/hide toggle
  if (mobileToggleBtn && sidebar) {
    mobileToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      sidebar.classList.toggle('mobile-show');
    });

    // Close mobile sidebar when clicking outside
    document.addEventListener('click', (e) => {
      if (sidebar.classList.contains('mobile-show') && !sidebar.contains(e.target) && e.target !== mobileToggleBtn) {
        sidebar.classList.remove('mobile-show');
      }
    });
  }

  // Nested Submenus handling
  const submenuToggles = document.querySelectorAll('.submenu-toggle');
  submenuToggles.forEach(toggle => {
    toggle.addEventListener('click', (e) => {
      e.preventDefault();
      
      // If sidebar is collapsed, we might want to expand it first or ignore submenu toggle
      if (sidebar && sidebar.classList.contains('collapsed')) {
        sidebar.classList.remove('collapsed');
        if (mainContent) mainContent.classList.remove('sidebar-collapsed');
        localStorage.setItem('sidebar-collapsed', 'false');
      }

      const parentLi = toggle.closest('li');
      parentLi.classList.toggle('expanded');
    });
  });
});
