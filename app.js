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

    return `Generate a ${width}x${height} pixel perfect image with ${bits}-bit color depth. The image should be: ${basePrompt}. Style: pixel art, ${bits}-bit, exact dimensions ${width}x${height} pixels, no antialiasing, precise pixel alignment`;
  }

  createImageContainer(id, promptString, width, height) {
    const container = document.createElement('div');
    container.className = 'image-container';
    
    // Create a canvas element for precise pixel sizing
    const canvas = document.createElement('canvas');
    canvas.id = id;
    canvas.className = 'generated-image';
    canvas.width = width;
    canvas.height = height;
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = 'Save Image';
    saveBtn.dataset.imageId = id;
    
    container.appendChild(canvas);
    container.appendChild(saveBtn);
    
    return container;
  }

  async saveImage(imageId) {
    const canvas = document.getElementById(imageId);
    if (!canvas) return;

    try {
      // Convert to blob
      const blob = await new Promise(resolve => {
        canvas.toBlob(resolve, 'image/png');
      });
      
      // Create download link
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pixel-art-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to save image:', err);
      alert('Failed to save image. Please try again.');
    }
  }

  handleImageLoad(tempImg, canvas, width, height) {
    const ctx = canvas.getContext('2d');
    
    // Use nearest-neighbor interpolation for pixel-perfect scaling
    ctx.imageSmoothingEnabled = false;
    
    // Clear the canvas
    ctx.clearRect(0, 0, width, height);
    
    // Draw the image at the exact specified dimensions
    ctx.drawImage(tempImg, 0, 0, width, height);
    
    // Show the canvas
    canvas.classList.add('loaded');
    this.loading.classList.add('hidden');
  }

  generateImage() {
    if (!this.promptInput.value.trim()) {
      alert('Please enter an image prompt');
      return;
    }

    const width = parseInt(this.widthInput.value);
    const height = parseInt(this.heightInput.value);
    
    this.loading.classList.remove('hidden');
    const promptString = this.generatePromptString();
    const id = `generated-image-${this.imageCounter++}`;
    
    // Create container with canvas instead of img
    const container = this.createImageContainer(id, promptString, width, height);
    const canvas = container.querySelector('canvas');

    // Create a temporary image element to load the initial image
    const tempImg = new Image();
    tempImg.crossOrigin = 'anonymous';  // Enable cross-origin image loading
    
    // Add load event listener
    tempImg.addEventListener('load', () => {
      this.handleImageLoad(tempImg, canvas, width, height);
    });
    
    // Add error handling with 15-second delay
    let errorTimeout = setTimeout(() => {
      if (!tempImg.complete || tempImg.naturalWidth === 0) {
        console.error('Image generation timed out');
        this.loading.classList.add('hidden');
        alert('Failed to generate image. Please try again.');
      }
    }, 15000);

    // Clear timeout if image loads successfully
    tempImg.addEventListener('load', () => {
      clearTimeout(errorTimeout);
    });

    // Set the source to trigger loading
    tempImg.src = promptString;

    // Insert new image container at the start of the gallery
    this.gallery.insertBefore(container, this.gallery.firstChild);
  }
}

// Initialize the generator when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PixelPerfectGenerator();
});