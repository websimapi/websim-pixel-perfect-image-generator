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
    tempImg.crossOrigin = 'anonymous';  
    tempImg.alt = promptString; 
    tempImg.src = promptString; 
    
    tempImg.onload = () => {
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false; 
      ctx.drawImage(tempImg, 0, 0, canvas.width, canvas.height);
      canvas.classList.add('loaded');
      this.loading.classList.add('hidden');
      container.dataset.loaded = 'true';  
      tempImg.remove();
    };
    
    container.appendChild(tempImg);
    return container;
  }

  async saveImage(imageId) {
    const canvas = document.getElementById(imageId);
    const container = canvas.closest('.image-container');
    
    if (!canvas || !container.dataset.loaded) {
      console.error('Canvas not found or image not loaded');
      return;
    }

    try {
      const ctx = canvas.getContext('2d');
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      ctx.putImageData(imageData, 0, 0);
      
      canvas.toBlob((blob) => {
        if (!blob) {
          throw new Error('Failed to create blob from canvas');
        }
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `pixel-art-${Date.now()}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 'image/png');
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