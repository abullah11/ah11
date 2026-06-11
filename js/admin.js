// Admin Panel JavaScript

document.addEventListener('DOMContentLoaded', () => {
  // Initialize admin panel
  initializeAdminPanel();

  // Load user data
  loadUsers();

  // Load roles
  loadRoles();

  // Update stats
  updateStats();

  // Setup event listeners
  setupEventListeners();
});

/**
 * Initialize admin panel
 */
function initializeAdminPanel() {
  // Check if user has admin privileges
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

  if (!currentUser || (currentUser.role !== 'admin' && currentUser.role !== 'manager')) {
    // Redirect to dashboard if not admin or manager
    window.location.href = 'dashboard.html';
    return;
  }

  // Update profile in navbar
  updateProfileInNavbar(currentUser);
}

/**
 * Update profile in navbar
 */
function updateProfileInNavbar(user) {
  const profileName = document.getElementById('navProfileName');
  const profileRole = document.getElementById('navProfileRole');
  const profileImg = document.getElementById('navProfileImg');

  if (profileName) profileName.textContent = user.name || 'User';
  if (profileRole) {
    const roleNames = {
      'admin': 'مسؤول',
      'manager': 'مدير',
      'supervisor': 'مشرف',
      'user': 'يوزر'
    };
    profileRole.textContent = roleNames[user.role] || 'User';
  }
  if (profileImg && user.avatar) {
    profileImg.src = user.avatar;
    profileImg.style.display = 'block';
  }
}

/**
 * Load users from localStorage
 */
function loadUsers() {
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const tableBody = document.getElementById('usersTableBody');

  if (!tableBody) return;

  tableBody.innerHTML = '';

  users.forEach(user => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>
        <div class="user-info">
          <div class="user-avatar-small">
            ${user.avatar 
              ? `<img src="${user.avatar}" alt="${user.name}">`
              : `<i class="ph ph-user"></i>`
            }
          </div>
          <div class="user-details">
            <h4>${user.name}</h4>
            <p>${user.email}</p>
          </div>
        </div>
      </td>
      <td>${user.email}</td>
      <td>
        <span class="role-badge ${user.role}">${user.role}</span>
      </td>
      <td>
        <span class="status-pill status-${user.status}">${user.status}</span>
      </td>
      <td>
        <div class="action-buttons">
          <button class="action-btn edit" data-id="${user.id}">
            <i class="ph ph-pencil-simple"></i>
          </button>
          <button class="action-btn delete" data-id="${user.id}">
            <i class="ph ph-trash"></i>
          </button>
        </div>
      </td>
    `;
    tableBody.appendChild(row);
  });

  // Add event listeners to action buttons
  tableBody.querySelectorAll('.action-btn.edit').forEach(btn => {
    btn.addEventListener('click', (e) => editUser(e.currentTarget.dataset.id));
  });

  tableBody.querySelectorAll('.action-btn.delete').forEach(btn => {
    btn.addEventListener('click', (e) => deleteUser(e.currentTarget.dataset.id));
  });
}

/**
 * Load roles
 */
function loadRoles() {
  const rolesGrid = document.getElementById('rolesGrid');

  if (!rolesGrid) return;

  const roles = [
    {
      id: 'admin',
      name: 'Admin',
      icon: 'ph-shield-check',
      description: 'Full system access including user management and settings',
      permissions: ['All permissions']
    },
    {
      id: 'manager',
      name: 'Manager',
      icon: 'ph-crown',
      description: 'Can manage users and view reports',
      permissions: ['User management', 'View reports', 'Access dashboard']
    },
    {
      id: 'supervisor',
      name: 'Supervisor',
      icon: 'ph-eye',
      description: 'Can monitor user activity and content',
      permissions: ['View user activity', 'Content monitoring']
    },
    {
      id: 'user',
      name: 'User',
      icon: 'ph-user',
      description: 'Basic access to conversion tools',
      permissions: ['Convert files', 'View history', 'Manage settings']
    }
  ];

  rolesGrid.innerHTML = '';

  roles.forEach(role => {
    const card = document.createElement('div');
    card.className = 'role-card';
    card.innerHTML = `
      <div class="role-card-header">
        <div class="role-card-title">
          <i class="ph ${role.icon}"></i>
          ${role.name}
        </div>
      </div>
      <p class="role-description">${role.description}</p>
      <div class="role-permissions">
        ${role.permissions.map(perm => `
          <span class="permission-tag">${perm}</span>
        `).join('')}
      </div>
    `;
    rolesGrid.appendChild(card);
  });
}

/**
 * Update statistics
 */
function updateStats() {
  const users = JSON.parse(localStorage.getItem('users') || '[]');

  const totalUsers = users.length;
  const totalAdmins = users.filter(u => u.role === 'admin').length;
  const totalManagers = users.filter(u => u.role === 'manager').length;
  const totalSupervisors = users.filter(u => u.role === 'supervisor').length;

  const totalUsersEl = document.getElementById('totalUsers');
  const totalAdminsEl = document.getElementById('totalAdmins');
  const totalManagersEl = document.getElementById('totalManagers');
  const totalSupervisorsEl = document.getElementById('totalSupervisors');

  if (totalUsersEl) totalUsersEl.textContent = totalUsers;
  if (totalAdminsEl) totalAdminsEl.textContent = totalAdmins;
  if (totalManagersEl) totalManagersEl.textContent = totalManagers;
  if (totalSupervisorsEl) totalSupervisorsEl.textContent = totalSupervisors;
}

/**
 * Setup event listeners
 */
function setupEventListeners() {
  // Add user button
  const addUserBtn = document.getElementById('btnAddUser');
  if (addUserBtn) {
    addUserBtn.addEventListener('click', () => showUserModal());
  }

  // Close modal
  const closeModalBtn = document.getElementById('closeUserModal');
  const cancelUserBtn = document.getElementById('cancelUserBtn');

  if (closeModalBtn) {
    closeModalBtn.addEventListener('click', () => hideUserModal());
  }

  if (cancelUserBtn) {
    cancelUserBtn.addEventListener('click', () => hideUserModal());
  }

  // User form submission
  const userForm = document.getElementById('userForm');
  if (userForm) {
    userForm.addEventListener('submit', handleUserFormSubmit);
  }

  // Close modal when clicking outside
  const modal = document.getElementById('userModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        hideUserModal();
      }
    });
  }
}

/**
 * Show user modal
 */
function showUserModal(userId = null) {
  const modal = document.getElementById('userModal');
  const modalTitle = document.getElementById('userModalTitle');
  const userForm = document.getElementById('userForm');

  if (!modal || !modalTitle || !userForm) return;

  // Reset form
  userForm.reset();

  if (userId) {
    // Edit mode
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.id === userId);

    if (user) {
      modalTitle.textContent = 'Edit User';
      document.getElementById('userName').value = user.name;
      document.getElementById('userEmail').value = user.email;
      document.getElementById('userRole').value = user.role;
      document.getElementById('userStatus').value = user.status;
      userForm.dataset.userId = userId;
    }
  } else {
    // Add mode
    modalTitle.textContent = 'Add New User';
    delete userForm.dataset.userId;
  }

  modal.classList.add('active');
}

/**
 * Hide user modal
 */
function hideUserModal() {
  const modal = document.getElementById('userModal');
  if (modal) {
    modal.classList.remove('active');
  }
}

/**
 * Handle user form submission
 */
function handleUserFormSubmit(e) {
  e.preventDefault();

  const userForm = document.getElementById('userForm');
  const userId = userForm.dataset.userId;

  const userData = {
    id: userId || Date.now().toString(),
    name: document.getElementById('userName').value,
    email: document.getElementById('userEmail').value,
    role: document.getElementById('userRole').value,
    status: document.getElementById('userStatus').value,
    avatar: null,
    createdAt: userId ? undefined : new Date().toISOString()
  };

  let users = JSON.parse(localStorage.getItem('users') || '[]');

  if (userId) {
    // Update existing user
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) {
      users[index] = { ...users[index], ...userData };
    }
  } else {
    // Add new user
    users.push(userData);
  }

  localStorage.setItem('users', JSON.stringify(users));

  // Refresh UI
  loadUsers();
  updateStats();
  hideUserModal();

  // Show notification
  showNotification(userId ? 'User updated successfully' : 'User added successfully', 'success');
}

/**
 * Edit user
 */
function editUser(userId) {
  showUserModal(userId);
}

/**
 * Delete user
 */
function deleteUser(userId) {
  if (!confirm('Are you sure you want to delete this user?')) return;

  let users = JSON.parse(localStorage.getItem('users') || '[]');
  users = users.filter(u => u.id !== userId);

  localStorage.setItem('users', JSON.stringify(users));

  // Refresh UI
  loadUsers();
  updateStats();

  // Show notification
  showNotification('User deleted successfully', 'success');
}

/**
 * Show notification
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
