document.addEventListener('DOMContentLoaded', () => {
  // Advanced Accordions toggles
  const accordions = document.querySelectorAll('.advanced-accordion');
  accordions.forEach(acc => {
    const header = acc.querySelector('.accordion-header');
    if (header) {
      header.addEventListener('click', () => {
        acc.classList.toggle('open');
      });
    }
  });

  // Conversion triggers
  const convertButtons = document.querySelectorAll('.btn-convert-trigger');
  convertButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const activeFile = window.currentUploadedFile;
      if (!activeFile) {
        alert("Please upload or drag a file first!");
        return;
      }

      // Gather formatting settings based on active type
      let settings = {};
      if (activeFile.type === 'video') {
        const format = document.getElementById('videoFormat').value;
        const resolution = document.getElementById('videoResolution').value;
        const codec = document.getElementById('videoCodec').value;
        settings = { format, resolution, codec, targetFormat: format };
      } else if (activeFile.type === 'audio') {
        const format = document.getElementById('audioFormat').value;
        const bitrate = document.getElementById('audioBitrate').value;
        settings = { format, bitrate, targetFormat: format };
      } else {
        const format = document.getElementById('imageFormat').value;
        const dpi = document.getElementById('imageDPI').value;
        settings = { format, dpi, targetFormat: format };
      }

      // Hide the initial analyzer card and settings cards
      const fileCard = document.getElementById('fileAnalysisCard');
      const conversionPanel = document.getElementById('conversionPanel');
      if (fileCard) fileCard.style.display = 'none';
      if (conversionPanel) conversionPanel.style.display = 'none';

      // Reset flow step timelines back to initial
      const flowStepAnalysis = document.getElementById('flowStepAnalysis');
      const flowStepDetect = document.getElementById('flowStepDetect');
      if (flowStepAnalysis) flowStepAnalysis.classList.remove('active');
      if (flowStepDetect) flowStepDetect.classList.remove('active');
      document.querySelectorAll('.flow-line').forEach(line => line.classList.remove('active'));

      // Call queue logic
      if (typeof window.addToFileQueue === 'function') {
        window.addToFileQueue(activeFile, settings);
      }
    });
  });
});
