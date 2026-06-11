window.queueItems = [];
window.isQueueProcessing = false;
window.isQueuePaused = false;

window.addToFileQueue = function(fileData, settings) {
  const queueCard = document.getElementById('fileQueueCard');
  if (queueCard) {
    queueCard.style.display = 'block';
  }

  // Create a new queue item
  const newItem = {
    id: 'q_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
    name: fileData.name,
    size: fileData.size,
    type: fileData.type,
    targetFormat: settings.targetFormat || 'MP4',
    resolution: settings.resolution || '',
    status: 'waiting', // waiting, uploading, converting, optimizing, completed, failed
    progress: 0,
    file: fileData.file
  };

  window.queueItems.push(newItem);
  renderQueue();
  
  if (!window.isQueueProcessing && !window.isQueuePaused) {
    window.startProcessingQueue();
  }
};

function renderQueue() {
  const listEl = document.getElementById('queueList');
  const countEl = document.getElementById('queueItemsCount');
  if (!listEl) return;

  listEl.innerHTML = '';
  
  window.queueItems.forEach(item => {
    const li = document.createElement('li');
    li.className = 'queue-item';
    li.id = item.id;

    let iconClass = 'ph-file-text';
    if (item.type === 'video') iconClass = 'ph-film';
    else if (item.type === 'audio') iconClass = 'ph-music-notes';
    else if (item.type === 'image') iconClass = 'ph-image';

    let statusLabel = 'Waiting...';
    let statusClass = 'waiting';
    
    if (item.status === 'uploading') {
      statusLabel = 'Uploading... (' + item.progress + '%)';
      statusClass = 'uploading';
    } else if (item.status === 'converting') {
      statusLabel = 'Converting... (' + item.progress + '%)';
      statusClass = 'converting';
    } else if (item.status === 'completed') {
      statusLabel = 'Completed';
      statusClass = 'completed';
    } else if (item.status === 'failed') {
      statusLabel = 'Failed';
      statusClass = 'failed';
    }

    li.innerHTML = `
      <div class="queue-item-info">
        <i class="ph ${iconClass} queue-item-icon"></i>
        <div>
          <div class="queue-item-name">${item.name}</div>
          <div class="queue-item-size">${item.size} &bull; to ${item.targetFormat}</div>
        </div>
      </div>
      <div class="queue-item-status-wrapper">
        <span class="queue-status-text ${statusClass}">${statusLabel}</span>
        ${item.status === 'completed' ? `
          <button class="queue-item-action btn-download-item" data-id="${item.id}" title="Download Converted File">
            <i class="ph ph-download-simple"></i>
          </button>
        ` : ''}
        <button class="queue-item-action btn-delete-item" data-id="${item.id}">
          <i class="ph ph-x"></i>
        </button>
      </div>
    `;

    listEl.appendChild(li);
  });

  // Update footer count
  if (countEl) {
    const activeCount = window.queueItems.filter(i => i.status !== 'completed').length;
    countEl.innerText = activeCount + " files in queue";
  }

  // Bind individual delete buttons
  const deleteButtons = listEl.querySelectorAll('.btn-delete-item');
  deleteButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const itemId = btn.getAttribute('data-id');
      removeQueueItem(itemId);
    });
  });

  // Bind individual download buttons
  const downloadButtons = listEl.querySelectorAll('.btn-download-item');
  downloadButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const itemId = btn.getAttribute('data-id');
      const item = window.queueItems.find(i => i.id === itemId);
      if (item && typeof window.downloadQueueItem === 'function') {
        window.downloadQueueItem(item);
      }
    });
  });
}

function removeQueueItem(id) {
  const itemIndex = window.queueItems.findIndex(i => i.id === id);
  if (itemIndex > -1) {
    const item = window.queueItems[itemIndex];
    
    // If we're deleting the active converting item, stop progress first
    if ((item.status === 'uploading' || item.status === 'converting' || item.status === 'optimizing') && window.isQueueProcessing) {
      window.cancelProgressAnimation();
    }
    
    window.queueItems.splice(itemIndex, 1);
    renderQueue();

    // If queue is empty, hide queue card
    if (window.queueItems.length === 0) {
      document.getElementById('fileQueueCard').style.display = 'none';
      document.getElementById('conversionProgressCard').style.display = 'none';
    } else if (window.isQueueProcessing) {
      window.startProcessingQueue();
    }
  }
}

// Global actions
document.addEventListener('DOMContentLoaded', () => {
  const btnClear = document.getElementById('btnClearQueue');
  const btnPause = document.getElementById('btnPauseQueue');

  if (btnClear) {
    btnClear.addEventListener('click', () => {
      window.cancelProgressAnimation();
      window.queueItems = [];
      renderQueue();
      document.getElementById('fileQueueCard').style.display = 'none';
      document.getElementById('conversionProgressCard').style.display = 'none';
      document.getElementById('downloadCenterCard').style.display = 'none';
    });
  }

  if (btnPause) {
    btnPause.addEventListener('click', () => {
      window.isQueuePaused = !window.isQueuePaused;
      if (window.isQueuePaused) {
        btnPause.innerText = 'Resume All';
        window.isQueueProcessing = false;
        // Pause active item
        const activeItem = window.queueItems.find(i => ['uploading', 'converting'].includes(i.status));
        if (activeItem) {
          activeItem.status = 'waiting';
          renderQueue();
        }
      } else {
        btnPause.innerText = 'Pause All';
        window.startProcessingQueue();
      }
    });
  }
});

// Expose render function
window.renderQueue = renderQueue;
