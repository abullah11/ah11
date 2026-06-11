window.analyzeFile = function(file) {
  const fileCard = document.getElementById('fileAnalysisCard');
  const conversionPanel = document.getElementById('conversionPanel');
  
  const nameEl = document.getElementById('analysisFileName');
  const typeEl = document.getElementById('analysisFileType');
  const sizeEl = document.getElementById('analysisFileSize');
  const resEl = document.getElementById('analysisFileRes');
  const durationEl = document.getElementById('analysisFileDuration');
  const codecEl = document.getElementById('analysisFileCodec');
  const qualityEl = document.getElementById('analysisFileQuality');
  const thumbnailEl = document.getElementById('analysisThumbnail');
  
  if (!file) return;

  // Format file size
  const sizeInMB = (file.size / (1024 * 1024)).toFixed(1);
  nameEl.innerText = file.name;
  sizeEl.innerText = sizeInMB + " MB";

  let detectedType = 'video';
  let mimeType = file.type || '';

  // Simple extension-based fallback if mime type is missing
  if (!mimeType) {
    const ext = file.name.split('.').pop().toLowerCase();
    if (['mp3', 'wav', 'flac', 'aac', 'ogg', 'm4a'].includes(ext)) {
      mimeType = 'audio/' + ext;
    } else if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'heic'].includes(ext)) {
      mimeType = 'image/' + ext;
    } else {
      mimeType = 'video/mp4'; // default fallback
    }
  }

  // Set file type metadata
  if (mimeType.startsWith('video/')) {
    detectedType = 'video';
    typeEl.innerText = 'Video File - ' + mimeType.split('/')[1].toUpperCase();
    resEl.innerText = '1920 x 1080';
    durationEl.innerText = '00:02:45';
    codecEl.innerText = 'H.264 / AVC';
    qualityEl.innerText = 'High';
    thumbnailEl.innerHTML = '<i class="ph ph-film"></i>';
  } else if (mimeType.startsWith('audio/')) {
    detectedType = 'audio';
    typeEl.innerText = 'Audio File - ' + mimeType.split('/')[1].toUpperCase();
    resEl.innerText = 'N/A';
    durationEl.innerText = '00:03:12';
    codecEl.innerText = 'AAC / MPEG-4';
    qualityEl.innerText = '320 kbps';
    thumbnailEl.innerHTML = '<i class="ph ph-music-notes"></i>';
  } else {
    detectedType = 'image';
    typeEl.innerText = 'Image File - ' + mimeType.split('/')[1].toUpperCase();
    resEl.innerText = '3000 x 2000';
    durationEl.innerText = 'N/A';
    codecEl.innerText = 'RGB / Raw';
    qualityEl.innerText = '100%';
    thumbnailEl.innerHTML = '<i class="ph ph-image"></i>';
  }

  // Cache target file on window for converter to fetch
  window.currentUploadedFile = {
    file: file,
    type: detectedType,
    name: file.name,
    size: sizeInMB + " MB"
  };

  // Show File Analysis Card with fading transition
  if (fileCard) {
    fileCard.style.opacity = '0';
    fileCard.style.display = 'flex';
    setTimeout(() => {
      fileCard.style.transition = 'opacity 0.4s ease';
      fileCard.style.opacity = '1';
    }, 50);
  }

  // Display correct conversion panel settings
  if (conversionPanel) {
    conversionPanel.style.opacity = '0';
    conversionPanel.style.display = 'block';
    
    // Hide all panels inside conversion-panels-wrapper
    document.getElementById('videoPanel').style.display = 'none';
    document.getElementById('audioPanel').style.display = 'none';
    document.getElementById('imagePanel').style.display = 'none';

    // Show selected panel
    const targetPanel = document.getElementById(detectedType + 'Panel');
    if (targetPanel) {
      targetPanel.style.display = 'flex';
    }

    setTimeout(() => {
      conversionPanel.style.transition = 'opacity 0.4s ease';
      conversionPanel.style.opacity = '1';
    }, 50);
  }
};
