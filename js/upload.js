document.addEventListener('DOMContentLoaded', () => {
  // Initialize particles background if tsParticles is available
  if (typeof tsParticles !== 'undefined') {
    tsParticles.load("particle-background", {
      fpsLimit: 120,
      particles: {
        number: {
          value: 45,
          density: {
            enable: true,
            area: 800
          }
        },
        color: {
          value: ["#E65100", "#0088ff", "#820df2"]
        },
        shape: {
          type: "circle"
        },
        opacity: {
          value: 0.25,
          random: true,
          animation: {
            enable: true,
            speed: 1,
            minimumValue: 0.1,
            sync: false
          }
        },
        size: {
          value: { min: 1, max: 4 },
          random: true
        },
        links: {
          enable: true,
          distance: 150,
          color: "rgba(255, 255, 255, 0.05)",
          opacity: 0.4,
          width: 1
        },
        move: {
          enable: true,
          speed: 1.2,
          direction: "none",
          random: false,
          straight: false,
          outModes: {
            default: "out"
          }
        }
      },
      detectRetina: true
    });
  }

  // File drag-and-drop elements
  const uploadArea = document.getElementById('uploadArea');
  const fileInput = document.getElementById('fileInput');
  const flowStepAnalysis = document.getElementById('flowStepAnalysis');
  const flowStepDetect = document.getElementById('flowStepDetect');

  if (uploadArea && fileInput) {
    // Open file dialog when clicking upload area
    uploadArea.addEventListener('click', () => {
      fileInput.click();
    });

    // Drag-over styling
    uploadArea.addEventListener('dragover', (e) => {
      e.preventDefault();
      uploadArea.classList.add('dragover');
    });

    uploadArea.addEventListener('dragleave', () => {
      uploadArea.classList.remove('dragover');
    });

    // Handle dropped files
    uploadArea.addEventListener('drop', (e) => {
      e.preventDefault();
      uploadArea.classList.remove('dragover');
      const files = e.dataTransfer.files;
      if (files.length > 0) {
        handleUploadedFiles(files);
      }
    });

    // Handle selected files
    fileInput.addEventListener('change', () => {
      const files = fileInput.files;
      if (files.length > 0) {
        handleUploadedFiles(files);
      }
    });
  }

  // Cloud action mocks
  const cloudButtons = ['btnGoogleDrive', 'btnDropbox', 'btnOneDrive', 'btnUrl'];
  cloudButtons.forEach(id => {
    const btn = document.getElementById(id);
    if (btn) {
      btn.addEventListener('click', (e) => {
        e.stopPropagation(); // prevent opening file dialog
        const mockFiles = [
          { name: 'Cloud_Media_File.mp4', size: 104857600, type: 'video/mp4' }
        ];
        handleUploadedFiles(mockFiles);
      });
    }
  });

  function handleUploadedFiles(files) {
    // We animate the upload timeline
    const firstFile = files[0];
    
    // Step 1: Upload is active
    // Step 2: analysis engine active
    if (flowStepAnalysis) {
      setTimeout(() => {
        flowStepAnalysis.classList.add('active');
        document.querySelectorAll('.flow-line')[0]?.classList.add('active');
      }, 500);
    }
    
    // Step 3: detect type active
    if (flowStepDetect) {
      setTimeout(() => {
        flowStepDetect.classList.add('active');
        document.querySelectorAll('.flow-line')[1]?.classList.add('active');
      }, 1000);
    }

    // Scroll to interactive grid
    setTimeout(() => {
      const uploadSec = document.getElementById('upload-section');
      if (uploadSec) {
        uploadSec.scrollIntoView({ behavior: 'smooth' });
      }
      // Call analyzer in analyzer.js
      if (typeof window.analyzeFile === 'function') {
        window.analyzeFile(firstFile);
      }
    }, 1200);
  }
});
