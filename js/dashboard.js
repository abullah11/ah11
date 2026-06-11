// Dashboard User Management
document.addEventListener('DOMContentLoaded', () => {
  // Initialize user management
  const currentUser = initializeUserManagement();
  
  if (currentUser) {
    // Update user profile in navbar
    updateUserProfileInNavbar(currentUser);
    // Show/hide admin panel link
    updateAdminPanelLink(currentUser);
  }
  
  // Chart.js Default styling
  if (typeof Chart !== 'undefined') {
    Chart.defaults.color = '#a0a5c0';
    Chart.defaults.font.family = "'Inter', sans-serif";
  }
});

/**
 * Initialize user management
 */
function initializeUserManagement() {
  const currentUserStr = localStorage.getItem('currentUser');
  
  if (!currentUserStr) {
    // Not logged in
    const currentPath = window.location.pathname;
    if (!currentPath.includes('login.html') && !currentPath.includes('register.html') && !currentPath.includes('index.html')) {
      // Allow viewing dashboard but show login prompt
      return null;
    }
    return null;
  }
  
  return JSON.parse(currentUserStr);
}

/**
 * Update user profile in navbar
 */
function updateUserProfileInNavbar(user) {
  const userProfile = document.getElementById('userProfile');
  const authButtons = document.getElementById('authButtons');
  const navProfileName = document.getElementById('navProfileName');
  const navProfileRole = document.getElementById('navProfileRole');
  const navProfileImg = document.getElementById('navProfileImg');
  const navProfileAvatar = document.getElementById('navProfileAvatar');
  
  if (authButtons) authButtons.style.display = 'none';
  if (userProfile) userProfile.style.display = 'flex';
  
  if (navProfileName) navProfileName.textContent = user.name || 'User';
  
  const roleNames = {
    'admin': 'مسؤول',
    'manager': 'مدير',
    'supervisor': 'مشرف',
    'user': 'يوزر'
  };
  
  if (navProfileRole) {
    navProfileRole.textContent = roleNames[user.role] || 'User';
  }
  
  if (user.avatar && navProfileImg && navProfileAvatar) {
    navProfileImg.src = user.avatar;
    navProfileImg.style.display = 'block';
    const icon = navProfileAvatar.querySelector('i');
    if (icon) icon.style.display = 'none';
  }
}

/**
 * Show/hide admin panel link
 */
function updateAdminPanelLink(user) {
  const adminPanelLink = document.getElementById('adminPanelLink');
  
  if (adminPanelLink) {
    if (user.role === 'admin' || user.role === 'manager') {
      adminPanelLink.style.display = 'inline-flex';
    } else {
      adminPanelLink.style.display = 'none';
    }
  }
}

// Original chart initialization
document.addEventListener('DOMContentLoaded', () => {

  // 1. Conversions Trend Chart (Line Chart)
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

  // 2. Files by Type Chart (Donut Chart)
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

  // 3. Populate Recent Activity from LocalStorage
  populateRecentActivity();
  
  // Listen for storage changes to update list dynamically
  window.addEventListener('storage', () => {
    populateRecentActivity();
  });
});

function populateRecentActivity() {
  const feedList = document.getElementById('activityFeedList');
  if (!feedList) return;

  const historyKey = 'convertx_history';
  let history = [];
  try {
    history = JSON.parse(localStorage.getItem(historyKey)) || [];
  } catch (e) {
    history = [];
  }

  if (history.length === 0) return;

  // Let's render the local storage items at the top of the feed list
  // Limit to 5 items to keep it clean
  const itemsToShow = history.slice(0, 5);
  
  // HTML builder
  let html = '';
  itemsToShow.forEach(item => {
    let iconClass = 'ph-file-text act-icon-image';
    let typeClass = 'act-icon-image';
    
    if (item.type.toLowerCase() === 'video') {
      iconClass = 'ph-film';
      typeClass = 'act-icon-video';
    } else if (item.type.toLowerCase() === 'audio') {
      iconClass = 'ph-music-notes';
      typeClass = 'act-icon-audio';
    } else if (item.type.toLowerCase() === 'image') {
      iconClass = 'ph-image';
      typeClass = 'act-icon-image';
    }

    html += `
      <li class="activity-row">
        <div class="act-details">
          <i class="ph ${iconClass} ${typeClass}"></i>
          <div>
            <strong>${item.name}</strong>
            <p>Processed successfully (${item.size})</p>
          </div>
        </div>
        <span class="act-status success">Converted</span>
        <span class="act-time">Just now</span>
      </li>
    `;
  });

  // Keep 3 hardcoded reference items at the bottom if feed is short
  const defaultHtml = `
    <li class="activity-row">
      <div class="act-details">
        <i class="ph ph-film act-icon-video"></i>
        <div>
          <strong>Nature Video.mp4</strong>
          <p>Converted to MP4 1080p</p>
        </div>
      </div>
      <span class="act-status success">Converted</span>
      <span class="act-time">2 min ago</span>
    </li>
    <li class="activity-row">
      <div class="act-details">
        <i class="ph ph-music-notes act-icon-audio"></i>
        <div>
          <strong>Podcast.wav</strong>
          <p>Converted to MP3 320kbps</p>
        </div>
      </div>
      <span class="act-status success">Converted</span>
      <span class="act-time">10 min ago</span>
    </li>
    <li class="activity-row">
      <div class="act-details">
        <i class="ph ph-image act-icon-image"></i>
        <div>
          <strong>Landscape.png</strong>
          <p>Converted to JPEG</p>
        </div>
      </div>
      <span class="act-status success">Converted</span>
      <span class="act-time">25 min ago</span>
    </li>
  `;

  feedList.innerHTML = html + defaultHtml;
}
