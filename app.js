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
  }

  generatePromptString() {
    const basePrompt = this.promptInput.value.trim();
    const width = this.widthInput.value;
    const height = this.heightInput.value;
    const bits = this.bitsSelect.value;

    return `Generate a ${width}x${height} pixel perfect image with ${bits}-bit color depth. The image should be: ${basePrompt}. Style: pixel art, ${bits}-bit, exact dimensions ${width}x${height} pixels, no antialiasing, precise pixel alignment`;
  }

  createImageElement(promptString) {
    const img = document.createElement('img');
    const id = `generated-image-${this.imageCounter++}`;
    
    img.id = id;
    img.className = 'generated-image';
    img.alt = promptString;
    img.src = promptString; // This will trigger the image generation
    
    return img;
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
    const img = this.createImageElement(promptString);

    // Add load event listener before adding to DOM
    img.addEventListener('load', () => this.handleImageLoad(img));
    
    // Add error handling
    img.addEventListener('error', () => {
      console.error('Image generation failed');
      this.loading.classList.add('hidden');
      alert('Failed to generate image. Please try again.');
    });

    // Insert new image at the start of the gallery
    this.gallery.insertBefore(img, this.gallery.firstChild);
  }
}

// Initialize the generator when the DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new PixelPerfectGenerator();
});