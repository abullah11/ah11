document.addEventListener('DOMContentLoaded', () => {
  // 1. Settings Tab Toggling
  const navBtns = document.querySelectorAll('.settings-nav-btn');
  const panels = document.querySelectorAll('.settings-panel-card');

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active from all nav btns
      navBtns.forEach(b => b.classList.remove('active'));
      // Add active to current
      btn.classList.add('active');

      // Hide all panels
      panels.forEach(p => p.style.display = 'none');

      // Show targeted panel
      const targetTab = btn.getAttribute('data-tab');
      const targetPanel = document.getElementById(`${targetTab}Panel`);
      if (targetPanel) {
        targetPanel.style.display = 'block';
      }
    });
  });

  // 2. Settings Toast Notification
  const toast = document.getElementById('settingsToast');
  const toastMsg = document.getElementById('toastMessage');

  function showToast(message, isSuccess = true) {
    if (!toast || !toastMsg) return;
    
    toastMsg.textContent = message;
    
    // Change color depending on success or error (mock style adjustment)
    if (isSuccess) {
      toast.style.backgroundColor = 'rgba(16, 185, 129, 0.9)'; // Success Green
      toast.style.borderColor = 'rgba(16, 185, 129, 0.25)';
      toast.querySelector('i').className = 'ph ph-check-circle';
    } else {
      toast.style.backgroundColor = 'rgba(239, 68, 68, 0.9)'; // Danger Red
      toast.style.borderColor = 'rgba(239, 68, 68, 0.25)';
      toast.querySelector('i').className = 'ph ph-warning-circle';
    }

    toast.classList.add('show');

    // Auto hide after 3 seconds
    setTimeout(() => {
      toast.classList.remove('show');
    }, 3000);
  }

  // 3. Avatar Upload Simulation
  const btnUploadAvatar = document.getElementById('btnUploadAvatar');
  const profileAvatar = document.getElementById('profileAvatar');

  if (btnUploadAvatar && profileAvatar) {
    btnUploadAvatar.addEventListener('click', () => {
      // Prompt user or simulate image picker
      const avatarUrl = prompt('Enter a profile photo URL or press OK to mock upload:');
      
      if (avatarUrl === null) return; // Cancelled
      
      if (avatarUrl.trim() === '') {
        // Mock default premium avatar
        profileAvatar.innerHTML = '<img src="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80" alt="Avatar">';
        showToast('Mock photo uploaded successfully!');
      } else {
        profileAvatar.innerHTML = `<img src="${avatarUrl}" alt="Avatar" onerror="this.src='https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'">`;
        showToast('Profile photo updated!');
      }
    });
  }

  // 4. Form Submit Handlers
  const profileForm = document.getElementById('profileForm');
  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const profName = document.getElementById('profName').value;
      showToast(`Profile changes saved for: ${profName}`);
    });
  }

  const preferencesForm = document.getElementById('preferencesForm');
  if (preferencesForm) {
    preferencesForm.addEventListener('submit', (e) => {
      e.preventDefault();
      showToast('Conversion preferences saved successfully!');
    });
  }

  const securityForm = document.getElementById('securityForm');
  if (securityForm) {
    securityForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const newPass = document.getElementById('newPass').value;
      const confNewPass = document.getElementById('confNewPass').value;

      if (newPass.trim() === '') {
        showToast('Password fields cannot be empty!', false);
        return;
      }

      if (newPass !== confNewPass) {
        showToast('Passwords do not match!', false);
        return;
      }

      showToast('Password updated successfully!');
      document.getElementById('currPass').value = '';
      document.getElementById('newPass').value = '';
      document.getElementById('confNewPass').value = '';
    });
  }
});
