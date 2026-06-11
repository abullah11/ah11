// Profile Management JavaScript

document.addEventListener('DOMContentLoaded', () => {
  initializeProfileManagement();
});

/**
 * Initialize profile management
 */
function initializeProfileManagement() {
  const uploadBtn = document.getElementById('btnUploadAvatar');
  const removeBtn = document.getElementById('btnRemoveAvatar');
  const avatarInput = document.getElementById('avatarInput');
  const profileImage = document.getElementById('profileImage');
  const profileIcon = document.getElementById('profileIcon');

  // Load existing profile image
  loadProfileImage();

  // Handle upload button click
  if (uploadBtn) {
    uploadBtn.addEventListener('click', () => {
      if (avatarInput) {
        avatarInput.click();
      }
    });
  }

  // Handle file input change
  if (avatarInput) {
    avatarInput.addEventListener('change', handleFileSelect);
  }

  // Handle remove button click
  if (removeBtn) {
    removeBtn.addEventListener('click', removeProfileImage);
  }

  // Handle profile form submission
  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    profileForm.addEventListener('submit', handleProfileFormSubmit);
  }
}

/**
 * Load profile image from localStorage
 */
function loadProfileImage() {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  const profileImage = document.getElementById('profileImage');
  const profileIcon = document.getElementById('profileIcon');
  const removeBtn = document.getElementById('btnRemoveAvatar');

  if (currentUser.avatar && profileImage) {
    profileImage.src = currentUser.avatar;
    profileImage.style.display = 'block';
    if (profileIcon) profileIcon.style.display = 'none';
    if (removeBtn) removeBtn.style.display = 'inline-flex';
  }
}

/**
 * Handle file selection
 */
function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  // Validate file size (max 1MB)
  if (file.size > 1024 * 1024) {
    showNotification('File size must be less than 1MB', 'error');
    return;
  }

  // Validate file type
  if (!file.type.match('image.*')) {
    showNotification('Please select an image file', 'error');
    return;
  }

  // Read and process the file
  const reader = new FileReader();
  reader.onload = function(e) {
    const imageData = e.target.result;

    // Update UI
    updateProfileImageUI(imageData);

    // Save to localStorage
    saveProfileImage(imageData);

    showNotification('Profile image updated successfully', 'success');
  };
  reader.readAsDataURL(file);
}

/**
 * Update profile image UI
 */
function updateProfileImageUI(imageData) {
  const profileImage = document.getElementById('profileImage');
  const profileIcon = document.getElementById('profileIcon');
  const removeBtn = document.getElementById('btnRemoveAvatar');

  if (profileImage) {
    profileImage.src = imageData;
    profileImage.style.display = 'block';
  }

  if (profileIcon) {
    profileIcon.style.display = 'none';
  }

  if (removeBtn) {
    removeBtn.style.display = 'inline-flex';
  }
}

/**
 * Save profile image to localStorage
 */
function saveProfileImage(imageData) {
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  currentUser.avatar = imageData;
  localStorage.setItem('currentUser', JSON.stringify(currentUser));

  // Update all users in localStorage
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const userIndex = users.findIndex(u => u.email === currentUser.email);

  if (userIndex !== -1) {
    users[userIndex].avatar = imageData;
    localStorage.setItem('users', JSON.stringify(users));
  }
}

/**
 * Remove profile image
 */
function removeProfileImage() {
  if (!confirm('Are you sure you want to remove your profile image?')) return;

  // Update UI
  const profileImage = document.getElementById('profileImage');
  const profileIcon = document.getElementById('profileIcon');
  const removeBtn = document.getElementById('btnRemoveAvatar');
  const avatarInput = document.getElementById('avatarInput');

  if (profileImage) {
    profileImage.src = '';
    profileImage.style.display = 'none';
  }

  if (profileIcon) {
    profileIcon.style.display = 'block';
  }

  if (removeBtn) {
    removeBtn.style.display = 'none';
  }

  if (avatarInput) {
    avatarInput.value = '';
  }

  // Remove from localStorage
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  delete currentUser.avatar;
  localStorage.setItem('currentUser', JSON.stringify(currentUser));

  // Update all users in localStorage
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const userIndex = users.findIndex(u => u.email === currentUser.email);

  if (userIndex !== -1) {
    delete users[userIndex].avatar;
    localStorage.setItem('users', JSON.stringify(users));
  }

  showNotification('Profile image removed successfully', 'success');
}

/**
 * Handle profile form submission
 */
function handleProfileFormSubmit(event) {
  event.preventDefault();

  const name = document.getElementById('profName').value;
  const email = document.getElementById('profEmail').value;
  const lang = document.getElementById('profLang').value;
  const zone = document.getElementById('profZone').value;

  // Update current user
  const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
  currentUser.name = name;
  currentUser.email = email;
  currentUser.language = lang;
  currentUser.timezone = zone;

  localStorage.setItem('currentUser', JSON.stringify(currentUser));

  // Update all users in localStorage
  const users = JSON.parse(localStorage.getItem('users') || '[]');
  const userIndex = users.findIndex(u => u.email === currentUser.email);

  if (userIndex !== -1) {
    users[userIndex] = currentUser;
    localStorage.setItem('users', JSON.stringify(users));
  }

  showNotification('Profile settings saved successfully', 'success');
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
