// Registration Page JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initializeRegistration();
});

/**
 * Initialize registration page
 */
function initializeRegistration() {
  // Setup registration form
  setupRegistrationForm();

  // Setup role selection
  setupRoleSelection();

  // Check if user is already logged in
  checkExistingLogin();
}

/**
 * Setup registration form
 */
function setupRegistrationForm() {
  const registerForm = document.getElementById('registerForm');

  if (registerForm) {
    registerForm.addEventListener('submit', handleRegistrationSubmit);
  }
}

/**
 * Setup role selection
 */
function setupRoleSelection() {
  const roleSelect = document.getElementById('userRole');

  if (roleSelect) {
    // Check if current user is admin to show role selection
    const currentUser = getCurrentUser();

    if (currentUser && (currentUser.role === 'admin' || currentUser.role === 'manager')) {
      // Show role selection options
      roleSelect.disabled = false;
    } else {
      // Hide role selection or set default
      roleSelect.value = 'user';
      roleSelect.disabled = true;
    }
  }
}

/**
 * Check if user is already logged in
 */
function checkExistingLogin() {
  const currentUser = localStorage.getItem('currentUser');

  if (currentUser) {
    // User is already logged in
    const userData = JSON.parse(currentUser);

    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1000);
  }
}

/**
 * Handle registration form submission
 */
function handleRegistrationSubmit(event) {
  event.preventDefault();

  const name = document.getElementById('regName').value;
  const email = document.getElementById('regEmail').value;
  const password = document.getElementById('regPassword').value;
  const confirmPassword = document.getElementById('regConfirmPassword').value;
  const role = document.getElementById('userRole').value;
  const termsAccepted = document.getElementById('termsAccepted').checked;

  // Validate form
  if (!name || !email || !password || !confirmPassword) {
    showNotification('Please fill in all required fields', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showNotification('Passwords do not match', 'error');
    return;
  }

  if (password.length < 8) {
    showNotification('Password must be at least 8 characters long', 'error');
    return;
  }

  if (!termsAccepted) {
    showNotification('You must accept the terms and conditions', 'error');
    return;
  }

  // Show loading state
  showLoadingState();

  // Simulate API call
  setTimeout(() => {
    // Check if user already exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const userExists = users.some(u => u.email === email);

    if (userExists) {
      // User already exists
      hideLoadingState();
      showNotification('An account with this email already exists', 'error');
      return;
    }

    // Create new user
    const newUser = {
      id: Date.now().toString(),
      name: name,
      email: email,
      password: password, // In a real app, this would be hashed
      role: role,
      status: 'active',
      createdAt: new Date().toISOString(),
      avatar: null
    };

    // Add to users array
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // Auto login the new user
    const userData = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      avatar: newUser.avatar
    };

    // Save login state
    loginUser(userData);

    // Hide loading state
    hideLoadingState();

    // Show success message
    showNotification('Account created successfully! Redirecting to dashboard...', 'success');

    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 1500);
  }, 1500);
}

/**
 * Show loading state
 */
function showLoadingState() {
  const registerForm = document.getElementById('registerForm');
  const submitBtn = registerForm.querySelector('button[type="submit"]');

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-circle-notch"></i> Creating Account...';
  }
}

/**
 * Hide loading state
 */
function hideLoadingState() {
  const registerForm = document.getElementById('registerForm');
  const submitBtn = registerForm.querySelector('button[type="submit"]');

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Create Account <i class="ph ph-user-plus"></i>';
  }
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
