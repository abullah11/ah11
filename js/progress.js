let progressInterval = null;
window.activeQueueItem = null;

window.startProcessingQueue = function() {
  if (window.isQueuePaused) return;

  // Find next waiting item
  const nextItem = window.queueItems.find(i => i.status === 'waiting');
  if (!nextItem) {
    window.isQueueProcessing = false;
    // Queue complete, show Download Center
    const activeUnfinished = window.queueItems.some(i => i.status !== 'completed');
    if (!activeUnfinished && window.queueItems.length > 0) {
      setTimeout(() => {
        document.getElementById('conversionProgressCard').style.display = 'none';
        if (typeof window.showDownloadCenter === 'function') {
          window.showDownloadCenter();
        }
      }, 600);
    }
    return;
  }

  window.isQueueProcessing = true;
  window.activeQueueItem = nextItem;

  // Hide download card during fresh conversions
  const downloadCard = document.getElementById('downloadCenterCard');
  if (downloadCard) downloadCard.style.display = 'none';

  // Show progress card
  const progressCard = document.getElementById('conversionProgressCard');
  if (progressCard) {
    progressCard.style.display = 'block';
  }

  // Setup details
  document.getElementById('progressFileName').innerText = nextItem.name;
  
  let flowText = "";
  if (nextItem.type === 'video') {
    flowText = "1920x1080 &rarr; " + (nextItem.resolution === '4K' ? '3840x2160 (4K)' : '1920x1080 (FHD)');
  } else if (nextItem.type === 'audio') {
    flowText = "Stereo &rarr; " + nextItem.targetFormat + " (" + nextItem.size + ")";
  } else {
    flowText = "Original &rarr; " + nextItem.targetFormat;
  }
  document.getElementById('progressFlowDetails').innerHTML = flowText;

  // Reset progress state
  let progress = 0;
  runProgressStep(nextItem, progress);
};

function runProgressStep(item, progress) {
  const ring = document.getElementById('progressRingCircle');
  const percentText = document.getElementById('progressPercentNum');
  const stageText = document.getElementById('progressStage');
  const remainingEl = document.getElementById('progressTime');
  const speedEl = document.getElementById('progressSpeed');

  if (progressInterval) clearInterval(progressInterval);

  progressInterval = setInterval(() => {
    if (window.isQueuePaused) {
      clearInterval(progressInterval);
      return;
    }

    progress += 2;
    item.progress = progress;

    if (progress > 100) progress = 100;

    // Update circular ring stroke-dashoffset
    // Total circumference = 2 * PI * r = 2 * 3.14159 * 70 = 439.8 (approx 440)
    const offset = 440 - (440 * progress / 100);
    if (ring) ring.setAttribute('stroke-dashoffset', offset);
    if (percentText) percentText.innerText = progress + "%";

    // Speed fluctuation
    const mockSpeed = (40 + Math.random() * 10).toFixed(1);
    if (speedEl) speedEl.innerText = mockSpeed + " MB/s";

    // Remaining time countdown
    const secondsLeft = Math.max(0, Math.ceil((100 - progress) * 0.4));
    const mins = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
    const secs = (secondsLeft % 60).toString().padStart(2, '0');
    if (remainingEl) remainingEl.innerText = `${mins}:${secs}`;

    // Timeline stages
    updateTimelineStages(progress);

    // Update queue UI
    if (progress % 10 === 0 || progress === 100) {
      if (typeof window.renderQueue === 'function') window.renderQueue();
    }

    if (progress >= 100) {
      clearInterval(progressInterval);
      item.status = 'completed';
      item.progress = 100;
      if (typeof window.renderQueue === 'function') window.renderQueue();
      
      // Update history in localStorage
      addFileToHistory(item);

      // Process next item
      setTimeout(() => {
        window.startProcessingQueue();
      }, 500);
    }
  }, 100);
}

function updateTimelineStages(progress) {
  const stageText = document.getElementById('progressStage');
  
  const stepUpload = document.getElementById('stepUpload');
  const stepAnalyze = document.getElementById('stepAnalyze');
  const stepConvert = document.getElementById('stepConvert');
  const stepOptimize = document.getElementById('stepOptimize');
  const stepComplete = document.getElementById('stepComplete');

  // Clear states
  const steps = [stepUpload, stepAnalyze, stepConvert, stepOptimize, stepComplete];
  steps.forEach(s => {
    if (s) {
      s.classList.remove('active');
      s.classList.remove('completed');
    }
  });

  if (progress < 20) {
    if (stageText) stageText.innerText = "Uploading";
    window.activeQueueItem.status = 'uploading';
    if (stepUpload) stepUpload.classList.add('active');
  } else if (progress < 40) {
    if (stageText) stageText.innerText = "Analyzing";
    if (stepUpload) stepUpload.classList.add('completed');
    if (stepAnalyze) stepAnalyze.classList.add('active');
  } else if (progress < 75) {
    if (stageText) stageText.innerText = "Converting";
    window.activeQueueItem.status = 'converting';
    if (stepUpload) stepUpload.classList.add('completed');
    if (stepAnalyze) stepAnalyze.classList.add('completed');
    if (stepConvert) stepConvert.classList.add('active');
  } else if (progress < 100) {
    if (stageText) stageText.innerText = "Optimizing";
    if (stepUpload) stepUpload.classList.add('completed');
    if (stepAnalyze) stepAnalyze.classList.add('completed');
    if (stepConvert) stepConvert.classList.add('completed');
    if (stepOptimize) stepOptimize.classList.add('active');
  } else {
    if (stageText) stageText.innerText = "Completed";
    steps.forEach(s => s?.classList.add('completed'));
  }
}

function addFileToHistory(item) {
  const historyKey = 'convertx_history';
  let history = [];
  try {
    history = JSON.parse(localStorage.getItem(historyKey)) || [];
  } catch (e) {
    history = [];
  }

  // Format date as standard YYYY-MM-DD
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, '0');
  const dd = String(today.getDate()).padStart(2, '0');
  const formattedDate = `${yyyy}-${mm}-${dd}`;

  const historyItem = {
    name: item.name,
    type: item.type.charAt(0).toUpperCase() + item.type.slice(1),
    size: item.size,
    date: formattedDate,
    status: 'Completed'
  };

  history.unshift(historyItem); // Add to beginning
  localStorage.setItem(historyKey, JSON.stringify(history));

  // Trigger event to notify dashboard or history table if open
  window.dispatchEvent(new Event('storage'));
}

window.cancelProgressAnimation = function() {
  if (progressInterval) {
    clearInterval(progressInterval);
  }
  window.isQueueProcessing = false;
};
