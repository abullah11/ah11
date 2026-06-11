// Login Page JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initializeLogin();
});

/**
 * Initialize login page
 */
function initializeLogin() {
  // Setup login form
  setupLoginForm();

  // Setup social login buttons
  setupSocialLoginButtons();

  // Check if user is already logged in
  checkExistingLogin();
}

/**
 * Setup login form
 */
function setupLoginForm() {
  const loginForm = document.getElementById('loginForm');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLoginSubmit);
  }

  // Setup forgot password button
  const forgotPasswordBtn = document.getElementById('btnForgot');
  if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener('click', handleForgotPassword);
  }
}

/**
 * Setup social login buttons
 */
function setupSocialLoginButtons() {
  // Google login
  const googleLoginBtn = document.getElementById('btnGoogleLogin');
  if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', () => {
      handleSocialLogin('google');
    });
  }

  // GitHub login
  const githubLoginBtn = document.getElementById('btnGithubLogin');
  if (githubLoginBtn) {
    githubLoginBtn.addEventListener('click', () => {
      handleSocialLogin('github');
    });
  }

  // Microsoft login
  const microsoftLoginBtn = document.getElementById('btnMicrosoftLogin');
  if (microsoftLoginBtn) {
    microsoftLoginBtn.addEventListener('click', () => {
      handleSocialLogin('microsoft');
    });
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
 * Handle login form submission
 */
function handleLoginSubmit(event) {
  event.preventDefault();

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;
  const rememberMe = document.getElementById('remember').checked;

  // Validate form
  if (!email || !password) {
    showNotification('Please fill in all fields', 'error');
    return;
  }

  // Show loading state
  showLoadingState();

  // Simulate API call
  setTimeout(() => {
    // Check credentials against localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
      // Login successful
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        avatar: user.avatar || null
      };

      // Save login state
      loginUser(userData);

      // Save remember me preference
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
      } else {
        localStorage.removeItem('rememberMe');
      }

      // Redirect to dashboard
      setTimeout(() => {
        window.location.href = 'dashboard.html';
      }, 500);
    } else {
      // Login failed
      hideLoadingState();
      showNotification('Invalid email or password', 'error');
    }
  }, 1000);
}

/**
 * Handle social login
 */
function handleSocialLogin(provider) {
  showLoadingState();

  // Simulate social login
  setTimeout(() => {
    // Mock user data based on provider
    const userData = {
      id: Date.now().toString(),
      name: `User from ${provider.charAt(0).toUpperCase() + provider.slice(1)}`,
      email: `user@${provider}.com`,
      role: 'user',
      provider: provider,
      avatar: null
    };

    // Save login state
    loginUser(userData);

    // Redirect to dashboard
    setTimeout(() => {
      window.location.href = 'dashboard.html';
    }, 500);
  }, 1000);
}

/**
 * Handle forgot password
 */
function handleForgotPassword() {
  const email = document.getElementById('email').value;

  if (!email) {
    showNotification('Please enter your email address', 'error');
    return;
  }

  // Simulate password reset
  showLoadingState();

  setTimeout(() => {
    hideLoadingState();
    showNotification('Password reset link sent to your email', 'success');
  }, 1500);
}

/**
 * Show loading state
 */
function showLoadingState() {
  const loginForm = document.getElementById('loginForm');
  const submitBtn = loginForm.querySelector('button[type="submit"]');

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="ph-circle-notch"></i> Signing In...';
  }
}

/**
 * Hide loading state
 */
function hideLoadingState() {
  const loginForm = document.getElementById('loginForm');
  const submitBtn = loginForm.querySelector('button[type="submit"]');

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.innerHTML = 'Sign In <i class="ph ph-sign-in"></i>';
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
