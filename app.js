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

  createImageContainer(id, promptString) {
    const container = document.createElement('div');
    container.className = 'image-container';
    
    const img = document.createElement('img');
    img.id = id;
    img.className = 'generated-image';
    img.alt = promptString;
    img.src = promptString;
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = 'Save Image';
    saveBtn.dataset.imageId = id;
    
    container.appendChild(img);
    container.appendChild(saveBtn);
    
    return container;
  }

  async saveImage(imageId) {
    const img = document.getElementById(imageId);
    if (!img) return;

    try {
      // Create a canvas to get the image data
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      ctx.drawImage(img, 0, 0);
      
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

  handleImageLoad(img) {
    img.classList.add('loaded');
    this.loading.classList.add('hidden');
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
    const img = container.querySelector('img');

    // Add load event listener before adding to DOM
    img.addEventListener('load', () => this.handleImageLoad(img));
    
    // Add error handling with 15-second delay
    let errorTimeout = setTimeout(() => {
      if (!img.complete || img.naturalWidth === 0) {
        console.error('Image generation timed out');
        this.loading.classList.add('hidden');
        alert('Failed to generate image. Please try again.');
      }
    }, 15000);

    // Clear timeout if image loads successfully
    img.addEventListener('load', () => {
      clearTimeout(errorTimeout);
    });

    // Insert new image container at the start of the gallery
    this.gallery.insertBefore(container, this.gallery.firstChild);
  }
}

// Initialize the generator when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PixelPerfectGenerator();
});