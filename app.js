class PixelPerfectGenerator {
  constructor() {
    this.initElements();
    this.bindEvents();
    this.imageCounter = 0;
  }

  initElements() {
    this.promptInput = document.getElementById('prompt');
    this.widthInput = document.getElementById('width');
    this.heightInput = document.getElementById('height');
    this.bitsSelect = document.getElementById('bits');
    this.generateBtn = document.getElementById('generate');
    this.loading = document.getElementById('loading');
    this.gallery = document.getElementById('gallery');
  }

  bindEvents() {
    this.generateBtn.addEventListener('click', () => this.generateImage());
    this.gallery.addEventListener('click', (e) => {
      if (e.target.matches('.save-btn')) {
        this.saveImage(e.target.dataset.imageId);
      }
    });
  }

  generatePromptString() {
    const basePrompt = this.promptInput.value.trim();
    const width = this.widthInput.value;
    const height = this.heightInput.value;
    const bits = this.bitsSelect.value;

    return `${width}x${height} pixel art, ${bits}-bit color depth. ${basePrompt}. Strict requirements: exact pixel dimensions ${width}x${height}, ${bits}-bit color depth, no anti-aliasing, pixel-perfect alignment, sharp pixel edges`;
  }

  createImageContainer(id, promptString) {
    const container = document.createElement('div');
    container.className = 'image-container';
    
    const canvas = document.createElement('canvas');
    canvas.id = id;
    canvas.className = 'generated-image';
    canvas.width = parseInt(this.widthInput.value);
    canvas.height = parseInt(this.heightInput.value);
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = 'Save Image';
    saveBtn.dataset.imageId = id;
    
    container.appendChild(canvas);
    container.appendChild(saveBtn);
    
    const tempImg = new Image();
    tempImg.style.display = 'none';
    tempImg.alt = promptString; 
    tempImg.src = promptString; 
    
    tempImg.onload = () => {
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.imageSmoothingEnabled = false;
      
      // First, draw at full size
      ctx.drawImage(tempImg, 0, 0, canvas.width, canvas.height);
      
      // Get the pixel data
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      
      // Clear and redraw to ensure pixel-perfect rendering
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.putImageData(imageData, 0, 0);
      
      canvas.classList.add('loaded');
      this.loading.classList.add('hidden');
      tempImg.remove();
    };
    
    container.appendChild(tempImg);
    return container;
  }

  async saveImage(imageId) {
    const canvas = document.getElementById(imageId);
    if (!canvas) return;

    // Create a new canvas to ensure we save at the exact dimensions
    const saveCanvas = document.createElement('canvas');
    saveCanvas.width = canvas.width;
    saveCanvas.height = canvas.height;
    
    const ctx = saveCanvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    
    // Copy the original canvas content
    ctx.drawImage(canvas, 0, 0);

    try {
      const blob = await new Promise((resolve, reject) => {
        saveCanvas.toBlob((blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error('Failed to create blob'));
          }
        }, 'image/png');
      });
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pixel-art-${canvas.width}x${canvas.height}-${Date.now()}.png`;
      
      // Trigger download
      document.body.appendChild(a);
      a.click();
      
      // Cleanup
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to save image:', err);
      alert('Failed to save image. Please try again.');
    }
  }

  generateImage() {
    if (!this.promptInput.value.trim()) {
      alert('Please enter an image prompt');
      return;
    }

    this.loading.classList.remove('hidden');
    const promptString = this.generatePromptString();
    const id = `generated-image-${this.imageCounter++}`;
    const container = this.createImageContainer(id, promptString);
    
    const tempImg = container.querySelector('img');
    let errorTimeout = setTimeout(() => {
      if (!tempImg.complete || tempImg.naturalWidth === 0) {
        console.error('Image generation timed out');
        this.loading.classList.add('hidden');
        alert('Failed to generate image. Please try again.');
      }
    }, 15000);

    tempImg.addEventListener('load', () => {
      clearTimeout(errorTimeout);
    });

    this.gallery.insertBefore(container, this.gallery.firstChild);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new PixelPerfectGenerator();
});