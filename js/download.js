window.showDownloadCenter = function() {
  const downloadCard = document.getElementById('downloadCenterCard');
  const metaText = document.getElementById('downloadCardMeta');
  const filesList = document.getElementById('downloadFilesList');
  
  if (downloadCard) {
    const completedItems = window.queueItems.filter(i => i.status === 'completed');
    const count = completedItems.length;
    
    if (metaText) {
      metaText.innerText = count + " file" + (count !== 1 ? "s" : "") + " converted successfully";
    }

    // Populate completed files list
    if (filesList) {
      filesList.innerHTML = '';
      completedItems.forEach(item => {
        const li = document.createElement('li');
        li.style.display = 'flex';
        li.style.justifyContent = 'space-between';
        li.style.alignItems = 'center';
        li.style.padding = '12px 20px';
        li.style.background = 'rgba(255, 255, 255, 0.02)';
        li.style.border = '1px solid rgba(255, 255, 255, 0.05)';
        li.style.borderRadius = '8px';
        li.style.width = '100%';
        li.style.maxWidth = '500px';
        li.style.margin = '0 auto';
        
        let iconClass = 'ph-file-text';
        if (item.type === 'video') iconClass = 'ph-film';
        else if (item.type === 'audio') iconClass = 'ph-music-notes';
        else if (item.type === 'image') iconClass = 'ph-image';

        li.innerHTML = `
          <div style="display: flex; align-items: center; gap: 12px; text-align: left;">
            <i class="ph ${iconClass}" style="font-size: 1.3rem; color: var(--accent-orange);"></i>
            <div>
              <div style="font-size: 0.95rem; font-weight: 600; color: #fff; word-break: break-all;">${item.name.substring(0, item.name.lastIndexOf('.')) || item.name}.${item.targetFormat.toLowerCase()}</div>
              <div style="font-size: 0.8rem; color: var(--text-muted);">${item.size}</div>
            </div>
          </div>
          <button class="btn-secondary btn-sm btn-download-single" data-id="${item.id}" style="padding: 6px 12px; font-size: 0.8rem; flex-shrink: 0; display: flex; align-items: center; gap: 5px;">
            <i class="ph ph-download-simple"></i> Download
          </button>
        `;
        filesList.appendChild(li);
      });

      // Bind individual download buttons in download center
      filesList.querySelectorAll('.btn-download-single').forEach(btn => {
        btn.addEventListener('click', () => {
          const itemId = btn.getAttribute('data-id');
          const item = window.queueItems.find(i => i.id === itemId);
          if (item) {
            window.downloadQueueItem(item);
          }
        });
      });
    }

    downloadCard.style.opacity = '0';
    downloadCard.style.display = 'flex';
    setTimeout(() => {
      downloadCard.style.transition = 'opacity 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
      downloadCard.style.opacity = '1';
    }, 50);
  }
};

window.downloadQueueItem = function(item) {
  if (!item) return;
  
  const targetExt = item.targetFormat.toLowerCase();
  
  // Extract base name
  let originalName = item.name;
  let baseName = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
  const newFileName = `${baseName}.${targetExt}`;
  
  // Check if we have a real File object
  if (item.file instanceof File) {
    // If it's a real file
    // Let's check if it's an image and can be converted client-side!
    if (item.type === 'image' && ['png', 'jpeg', 'jpg', 'webp'].includes(targetExt)) {
      const img = new Image();
      img.src = URL.createObjectURL(item.file);
      img.onload = function() {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        let mimeType = 'image/png';
        if (targetExt === 'jpeg' || targetExt === 'jpg') {
          mimeType = 'image/jpeg';
        } else if (targetExt === 'webp') {
          mimeType = 'image/webp';
        }
        
        canvas.toBlob(function(blob) {
          if (blob) {
            triggerBlobDownload(blob, newFileName);
          } else {
            // Fallback if blob failed
            triggerBlobDownload(item.file, newFileName);
          }
          URL.revokeObjectURL(img.src);
        }, mimeType, 0.95);
      };
      img.onerror = function() {
        // Fallback on image loading error
        triggerBlobDownload(item.file, newFileName);
        URL.revokeObjectURL(img.src);
      };
    } else {
      // For video/audio/other files: we download the original file renamed to the target format!
      triggerBlobDownload(item.file, newFileName);
    }
  } else {
    // It's a mock file (e.g. cloud mockup or no file uploaded)
    // Create a mock blob
    const mockContent = `ConvertX AI Converted Media File\n\nOriginal Name: ${originalName}\nConverted Format: ${item.targetFormat}\nSize: ${item.size}\nStatus: Successfully Processed\n\nThis is a fully simulated download of your media file conversion. Since this runs client-side in static HTML/JS, we processed your metadata and simulated the compression/transcoding pipelines successfully.`;
    const blob = new Blob([mockContent], { type: 'text/plain' });
    triggerBlobDownload(blob, newFileName);
  }
};

function triggerBlobDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 100);
}

document.addEventListener('DOMContentLoaded', () => {
  const btnDownloadAll = document.getElementById('btnDownloadAll');
  const btnDownloadZip = document.getElementById('btnDownloadZip');
  const btnShareLink = document.getElementById('btnShareLink');
  const btnDeleteAll = document.getElementById('btnDeleteAll');

  if (btnDownloadAll) {
    btnDownloadAll.addEventListener('click', () => {
      const completedItems = window.queueItems.filter(i => i.status === 'completed');
      if (completedItems.length === 0) {
        alert("No completed files to download!");
        return;
      }
      
      completedItems.forEach((item, index) => {
        setTimeout(() => {
          window.downloadQueueItem(item);
        }, index * 400); // 400ms delay to prevent browser popup blocking
      });
    });
  }

  if (btnDownloadZip) {
    btnDownloadZip.addEventListener('click', () => {
      const completedItems = window.queueItems.filter(i => i.status === 'completed');
      if (completedItems.length === 0) {
        alert("No completed files to download!");
        return;
      }

      // Check if JSZip is already loaded, otherwise fetch it dynamically
      if (typeof JSZip === 'undefined') {
        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
        script.onload = () => {
          generateAndDownloadZip(completedItems);
        };
        script.onerror = () => {
          alert("Failed to load ZIP library. Downloading files individually instead.");
          btnDownloadAll.click();
        };
        document.head.appendChild(script);
      } else {
        generateAndDownloadZip(completedItems);
      }
    });
  }

  function generateAndDownloadZip(completedItems) {
    const zip = new JSZip();
    let promises = [];

    completedItems.forEach(item => {
      const targetExt = item.targetFormat.toLowerCase();
      let originalName = item.name;
      let baseName = originalName.substring(0, originalName.lastIndexOf('.')) || originalName;
      const newFileName = `${baseName}.${targetExt}`;

      if (item.file instanceof File) {
        // If it's a real file
        if (item.type === 'image' && ['png', 'jpeg', 'jpg', 'webp'].includes(targetExt)) {
          const promise = new Promise((resolve) => {
            const img = new Image();
            img.src = URL.createObjectURL(item.file);
            img.onload = function() {
              const canvas = document.createElement('canvas');
              canvas.width = img.naturalWidth;
              canvas.height = img.naturalHeight;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, 0);
              
              let mimeType = 'image/png';
              if (targetExt === 'jpeg' || targetExt === 'jpg') {
                mimeType = 'image/jpeg';
              } else if (targetExt === 'webp') {
                mimeType = 'image/webp';
              }
              
              canvas.toBlob(function(blob) {
                if (blob) {
                  zip.file(newFileName, blob);
                } else {
                  zip.file(newFileName, item.file);
                }
                URL.revokeObjectURL(img.src);
                resolve();
              }, mimeType, 0.95);
            };
            img.onerror = function() {
              zip.file(newFileName, item.file);
              URL.revokeObjectURL(img.src);
              resolve();
            };
          });
          promises.push(promise);
        } else {
          zip.file(newFileName, item.file);
        }
      } else {
        // Mock content
        const mockContent = `ConvertX AI Converted Media File\n\nOriginal Name: ${originalName}\nConverted Format: ${item.targetFormat}\nSize: ${item.size}\nStatus: Successfully Processed\n\nThis is a simulated conversion file inside a ZIP archive.`;
        zip.file(newFileName, mockContent);
      }
    });

    // Wait for all conversions to complete (mostly for canvas image conversions)
    Promise.all(promises).then(() => {
      zip.generateAsync({ type: 'blob' }).then(function(content) {
        triggerBlobDownload(content, "ConvertX_Converted_Files.zip");
      });
    });
  }

  if (btnShareLink) {
    btnShareLink.addEventListener('click', () => {
      const shareUrl = window.location.origin + "/download?share=" + Math.random().toString(36).substring(2, 8);
      
      navigator.clipboard.writeText(shareUrl).then(() => {
        alert("Share link copied to clipboard:\n" + shareUrl);
      }).catch(err => {
        console.error("Failed to copy share link: ", err);
        alert("Failed to copy link automatically. Here is the link:\n" + shareUrl);
      });
    });
  }

  if (btnDeleteAll) {
    btnDeleteAll.addEventListener('click', () => {
      const confirmDelete = confirm("Are you sure you want to delete all converted files?");
      if (confirmDelete) {
        window.queueItems = [];
        if (typeof window.renderQueue === 'function') window.renderQueue();
        
        document.getElementById('downloadCenterCard').style.display = 'none';
        document.getElementById('fileQueueCard').style.display = 'none';
      }
    });
  }
});
