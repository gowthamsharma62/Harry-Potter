// Image Upload (Multiple Files Support)
// ============================================

let selectedFiles = [];
let storageInfo = { used: 0, limit: 1073741824, available: 1073741824, usedPercentage: 0 };

function initUpload() {
  // Fetch initial storage info
  fetchStorageInfo();
  
  // Dropzone click
  elements.dropzone.addEventListener('click', () => {
    elements.fileInput.click();
  });
  
  // File input change (multiple files)
  elements.fileInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 0) handleFilesSelection(files);
  });
  
  // Drag and drop
  elements.dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    elements.dropzone.classList.add('dragover');
  });
  
  elements.dropzone.addEventListener('dragleave', () => {
    elements.dropzone.classList.remove('dragover');
  });
  
  elements.dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    elements.dropzone.classList.remove('dragover');
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) handleFilesSelection(files);
  });
  
  // Clear preview
  elements.clearPreview.addEventListener('click', clearFileSelection);
  
  // Upload button
  elements.uploadBtn.addEventListener('click', uploadFiles);
  
  // URL upload
  elements.addUrlBtn.addEventListener('click', addImageFromUrl);
}

// Fetch and display storage info
async function fetchStorageInfo() {
  try {
    const response = await fetch('/api/storage');
    storageInfo = await response.json();
    updateStorageDisplay();
  } catch (error) {
    console.error('Failed to fetch storage info:', error);
  }
}

function updateStorageDisplay() {
  const storageUsedEl = document.getElementById('storageUsed');
  const storageUsedTextEl = document.getElementById('storageUsedText');
  
  if (storageUsedEl && storageUsedTextEl) {
    const usedMB = (storageInfo.used / (1024 * 1024)).toFixed(2);
    const percentage = parseFloat(storageInfo.usedPercentage);
    
    storageUsedEl.style.width = `${percentage}%`;
    storageUsedTextEl.textContent = `${usedMB} MB`;
    
    // Add warning/danger classes based on usage
    storageUsedEl.classList.remove('warning', 'danger');
    if (percentage >= 90) {
      storageUsedEl.classList.add('danger');
    } else if (percentage >= 70) {
      storageUsedEl.classList.add('warning');
    }
  }
}

function handleFilesSelection(files) {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const maxSize = 10 * 1024 * 1024; // 10MB per file
  
  let validFiles = [];
  let errors = [];
  
  files.forEach(file => {
    if (!allowedTypes.includes(file.type)) {
      errors.push(`${file.name}: Invalid format (only JPG, PNG, WEBP allowed)`);
    } else if (file.size > maxSize) {
      errors.push(`${file.name}: Exceeds 10MB limit`);
    } else {
      validFiles.push(file);
    }
  });
  
  if (errors.length > 0) {
    showUploadStatus(errors.join('<br>'), 'error');
  }
  
  if (validFiles.length === 0) return;
  
  // Add to existing selection
  selectedFiles = [...selectedFiles, ...validFiles];
  
  // Check total size against available storage
  const totalSize = selectedFiles.reduce((sum, f) => sum + f.size, 0);
  if (totalSize > storageInfo.available) {
    showUploadStatus(`Total selection (${formatFileSize(totalSize)}) exceeds available storage (${formatFileSize(storageInfo.available)})`, 'error');
  } else {
    hideUploadStatus();
  }
  
  updatePreviewGrid();
}

function updatePreviewGrid() {
  const previewGrid = document.getElementById('previewGrid');
  const previewCount = document.getElementById('previewCount');
  const previewTotalSize = document.getElementById('previewTotalSize');
  
  if (!previewGrid) return;
  
  previewGrid.innerHTML = '';
  
  selectedFiles.forEach((file, index) => {
    const item = document.createElement('div');
    item.className = 'preview-item';
    
    const img = document.createElement('img');
    const reader = new FileReader();
    reader.onload = (e) => {
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
    
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-item';
    removeBtn.innerHTML = '✕';
    removeBtn.title = `Remove ${file.name}`;
    removeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      removeFile(index);
    });
    
    item.appendChild(img);
    item.appendChild(removeBtn);
    item.title = `${file.name} (${formatFileSize(file.size)})`;
    previewGrid.appendChild(item);
  });
  
  // Update summary
  const totalSize = selectedFiles.reduce((sum, f) => sum + f.size, 0);
  previewCount.textContent = `${selectedFiles.length} file${selectedFiles.length !== 1 ? 's' : ''} selected`;
  previewTotalSize.textContent = formatFileSize(totalSize);
  
  // Show/hide preview and enable/disable upload button
  if (selectedFiles.length > 0) {
    elements.uploadPreview.classList.remove('hidden');
    elements.uploadBtn.disabled = false;
  } else {
    elements.uploadPreview.classList.add('hidden');
    elements.uploadBtn.disabled = true;
  }
}

function removeFile(index) {
  selectedFiles.splice(index, 1);
  updatePreviewGrid();
  
  if (selectedFiles.length === 0) {
    hideUploadStatus();
  }
}

function clearFileSelection() {
  selectedFiles = [];
  elements.fileInput.value = '';
  elements.uploadPreview.classList.add('hidden');
  elements.uploadBtn.disabled = true;
  hideUploadStatus();
}

async function uploadFiles() {
  if (selectedFiles.length === 0) return;
  
  const fileCount = selectedFiles.length;
  elements.uploadBtn.disabled = true;
  elements.uploadBtn.textContent = `Casting spell on ${fileCount} image${fileCount !== 1 ? 's' : ''}...`;
  
  const formData = new FormData();
  selectedFiles.forEach(file => {
    formData.append('images', file);
  });
  
  try {
    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });
    
    const data = await response.json();
    
    if (data.success) {
      const count = data.count || data.images.length;
      showUploadStatus(`✨ ${count} image${count !== 1 ? 's' : ''} successfully stored in the magical archive!`, 'success');
      showToast(`${count} new image${count !== 1 ? 's' : ''} added to the gallery!`, 'success');
      clearFileSelection();
      loadImages();
      
      // Update storage info
      if (data.storageInfo) {
        storageInfo = data.storageInfo;
        updateStorageDisplay();
      } else {
        fetchStorageInfo();
      }
    } else {
      showUploadStatus(data.error || 'Upload spell failed!', 'error');
      // Update storage info even on error
      if (data.storageInfo) {
        storageInfo = data.storageInfo;
        updateStorageDisplay();
      }
    }
  } catch (error) {
    console.error('Upload failed:', error);
    showUploadStatus('The spell backfired! Upload failed.', 'error');
  }
  
  elements.uploadBtn.disabled = false;
  elements.uploadBtn.innerHTML = '<span class="btn-glow"></span>Cast Upload Spell';
}

async function addImageFromUrl() {
  const url = elements.imageUrl.value.trim();
  const name = elements.imageName.value.trim();
  
  if (!url) {
    showUploadStatus('Please enter an image URL', 'error');
    return;
  }
  
  elements.addUrlBtn.disabled = true;
  elements.addUrlBtn.textContent = 'Summoning...';
  
  try {
    const response = await fetch('/api/add-url', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, fileName: name })
    });
    
    const data = await response.json();
    
    if (data.success) {
      showUploadStatus('Image summoned from the magical web! ✨', 'success');
      showToast('New image added to the gallery!', 'success');
      elements.imageUrl.value = '';
      elements.imageName.value = '';
      loadImages();
    } else {
      showUploadStatus(data.error || 'Summoning spell failed!', 'error');
    }
  } catch (error) {
    console.error('URL add failed:', error);
    showUploadStatus('Failed to summon image from URL', 'error');
  }
  
  elements.addUrlBtn.disabled = false;
  elements.addUrlBtn.innerHTML = '<span class="btn-glow"></span>Summon Image';
}

function showUploadStatus(message, type) {
  elements.uploadStatus.textContent = message;
  elements.uploadStatus.className = `upload-status ${type}`;
  elements.uploadStatus.classList.remove('hidden');
  
  if (type === 'success') {
    setTimeout(hideUploadStatus, 5000);
  }
}

function hideUploadStatus() {
  elements.uploadStatus.classList.add('hidden');
}

// ============================================
// Lightbox
// ============================================
