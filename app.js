class PixelPerfectGenerator {
  constructor() {
    this.promptSettings = {
      includePixelArt: true,
      includeDimensions: true, 
      includeBitDepth: true,
      includeRequirements: true
    };
    this.initElements();
    this.bindEvents();
    this.imageCounter = 0;
    this.originalImages = new Map(); 
  }

  initElements() {
    // Get main UI elements
    this.promptInput = document.getElementById('prompt');
    this.widthInput = document.getElementById('width');
    this.heightInput = document.getElementById('height');
    this.bitsSelect = document.getElementById('bits');
    this.generateBtn = document.getElementById('generate');
    this.loading = document.getElementById('loading');
    this.gallery = document.getElementById('gallery');
    
    // Get advanced settings elements
    this.toggleAdvancedBtn = document.querySelector('.toggle-advanced');
    this.advancedOptions = document.querySelector('.advanced-options');
    
    // Initialize toggle switches
    const toggles = {
      'pixel-art': 'includePixelArt',
      'dimensions': 'includeDimensions',
      'bit-depth': 'includeBitDepth',
      'requirements': 'includeRequirements'
    };

    // Set up each toggle switch
    for (const [toggleId, settingKey] of Object.entries(toggles)) {
      const toggle = document.getElementById(`toggle-${toggleId}`);
      if (toggle) {
        toggle.checked = this.promptSettings[settingKey];
        toggle.addEventListener('change', (e) => {
          this.promptSettings[settingKey] = e.target.checked;
        });
      }
    }
  }

  kebabCase(str) {
    return str
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .replace(/[\s_]+/g, '-')
      .toLowerCase();
  }

  bindEvents() {
    this.generateBtn.addEventListener('click', () => this.generateImage());
    this.gallery.addEventListener('click', (e) => {
      if (e.target.matches('.save-btn')) {
        this.saveImage(e.target.dataset.imageId);
      }
    });
    
    this.toggleAdvancedBtn.addEventListener('click', () => {
      this.advancedOptions.classList.toggle('hidden');
      this.toggleAdvancedBtn.classList.toggle('active');
    });
  }

  generatePromptString() {
    const basePrompt = this.promptInput.value.trim();
    const width = this.widthInput.value;
    const height = this.heightInput.value;
    const bits = this.bitsSelect.value;

    let promptParts = [];

    promptParts.push(basePrompt);

    if (this.promptSettings.includeDimensions) {
      promptParts.unshift(`${width}x${height}`);
    }

    if (this.promptSettings.includePixelArt) {
      promptParts.push('pixel art');
    }

    if (this.promptSettings.includeBitDepth) {
      promptParts.push(`${bits}-bit color depth`);
    }

    if (this.promptSettings.includeRequirements) {
      promptParts.push(`Strict requirements: exact pixel dimensions ${width}x${height}, ${bits}-bit color depth, no anti-aliasing, pixel-perfect alignment, sharp pixel edges`);
    }

    return promptParts.join(', ');
  }

  extractUniqueColors(imageData) {
    const colors = new Set();
    const data = imageData.data;
    
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      colors.add(`rgb(${r},${g},${b})`);
    }
    
    return Array.from(colors);
  }

  createColorPalette(colors) {
    const palette = document.createElement('div');
    palette.className = 'color-palette';
    
    colors.forEach(color => {
      const swatch = document.createElement('div');
      swatch.className = 'color-swatch';
      swatch.style.backgroundColor = color;
      swatch.setAttribute('data-color', color);
      palette.appendChild(swatch);
    });
    
    if (colors.length > 14) {
      palette.classList.add('scrollable');
    }
    
    return palette;
  }

  get2BitPalette() {
    return [
      'rgb(0,0,0)',      // Black
      'rgb(255,0,0)',    // Red
      'rgb(0,255,0)',    // Green
      'rgb(255,255,255)' // White
    ];
  }

  get3BitPalette() {
    return [
      'rgb(0,0,0)',      // Black
      'rgb(255,0,0)',    // Red
      'rgb(0,255,0)',    // Green
      'rgb(0,0,255)',    // Blue
      'rgb(255,255,0)',  // Yellow
      'rgb(255,0,255)',  // Magenta
      'rgb(0,255,255)',  // Cyan
      'rgb(255,255,255)' // White
    ];
  }

  get4BitPalette() {
    return [
      'rgb(0,0,0)',      // Black
      'rgb(128,0,0)',    // Dark Red
      'rgb(0,128,0)',    // Dark Green
      'rgb(128,128,0)',  // Dark Yellow
      'rgb(0,0,128)',    // Dark Blue
      'rgb(128,0,128)',  // Dark Magenta
      'rgb(0,128,128)',  // Dark Cyan
      'rgb(192,192,192)', // Light Gray
      'rgb(128,128,128)', // Dark Gray
      'rgb(255,0,0)',    // Bright Red
      'rgb(0,255,0)',    // Bright Green
      'rgb(255,255,0)',  // Bright Yellow
      'rgb(0,0,255)',    // Bright Blue
      'rgb(255,0,255)',  // Bright Magenta
      'rgb(0,255,255)',  // Bright Cyan
      'rgb(255,255,255)' // White
    ];
  }

  findClosestColor(r, g, b, palette) {
    let minDistance = Infinity;
    let closestColor = palette[0];
    
    for (const color of palette) {
      const [pr, pg, pb] = color.match(/\d+/g).map(Number);
      const distance = Math.sqrt(
        Math.pow(r - pr, 2) +
        Math.pow(g - pg, 2) +
        Math.pow(b - pb, 2)
      );
      
      if (distance < minDistance) {
        minDistance = distance;
        closestColor = color;
      }
    }
    
    return closestColor;
  }

  mapToColorDepth(imageData, bits) {
    const data = imageData.data;
    
    if (bits === 1) {
      return this.handle1BitColor(imageData);
    }
    
    if (bits === 2) {
      const palette = this.get2BitPalette();
      this.mapToPalette(data, palette);
    } else if (bits === 3) {
      const palette = this.get3BitPalette();
      this.mapToPalette(data, palette);
    } else if (bits === 4) {
      const palette = this.get4BitPalette();
      this.mapToPalette(data, palette);
    } else {
      const colors = Math.pow(2, bits);
      const factor = 256 / (colors - 1);
      
      for (let i = 0; i < data.length; i += 4) {
        data[i] = Math.round(Math.round(data[i] / factor) * factor);
        data[i + 1] = Math.round(Math.round(data[i + 1] / factor) * factor);
        data[i + 2] = Math.round(Math.round(data[i + 2] / factor) * factor);
      }
    }

    return imageData;
  }

  mapToPalette(data, palette) {
    for (let i = 0; i < data.length; i += 4) {
      const closestColor = this.findClosestColor(
        data[i],
        data[i + 1],
        data[i + 2],
        palette
      );
      const [r, g, b] = closestColor.match(/\d+/g).map(Number);
      data[i] = r;
      data[i + 1] = g;
      data[i + 2] = b;
    }
  }

  handle1BitColor(imageData) {
    const data = imageData.data;
    for (let i = 0; i < data.length; i += 4) {
      const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
      const value = avg > 128 ? 255 : 0;
      data[i] = data[i + 1] = data[i + 2] = value;
    }
    return imageData;
  }

  createColorDepthControls() {
    const controls = document.createElement('div');
    controls.className = 'color-depth-controls';
    
    const bitDepths = [
      { value: 24, label: '24-bit' },
      { value: 16, label: '16-bit' },
      { value: 8, label: '8-bit' },
      { value: 7, label: '7-bit' },
      { value: 6, label: '6-bit' },
      { value: 5, label: '5-bit' },
      { value: 4, label: '4-bit' },
      { value: 3, label: '3-bit' },
      { value: 2, label: '2-bit' },
      { value: 1, label: '1-bit' }
    ];

    const originalBtn = document.createElement('button');
    originalBtn.className = 'depth-btn original-btn';
    originalBtn.textContent = 'Original';
    controls.appendChild(originalBtn);

    bitDepths.forEach(({ value, label }) => {
      const btn = document.createElement('button');
      btn.className = 'depth-btn';
      btn.textContent = label;
      btn.dataset.bits = value;
      controls.appendChild(btn);
    });

    return controls;
  }

  createImageContainer(id, promptString) {
    const container = document.createElement('div');
    container.className = 'image-container';
    
    const canvas = document.createElement('canvas');
    canvas.id = id;
    canvas.className = 'generated-image';
    canvas.width = parseInt(this.widthInput.value);
    canvas.height = parseInt(this.heightInput.value);
    
    const controls = this.createColorDepthControls();
    
    const saveBtn = document.createElement('button');
    saveBtn.className = 'save-btn';
    saveBtn.textContent = 'Save Image';
    saveBtn.dataset.imageId = id;
    
    container.appendChild(canvas);
    container.appendChild(controls);
    container.appendChild(saveBtn);
    
    controls.addEventListener('click', (e) => {
      if (e.target.classList.contains('depth-btn')) {
        const buttons = controls.querySelectorAll('.depth-btn');
        buttons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        if (e.target.classList.contains('original-btn')) {
          this.restoreOriginalImage(id);
        } else {
          const bits = parseInt(e.target.dataset.bits);
          this.transformColorDepth(id, bits);
        }
      }
    });
    
    const tempImg = new Image();
    tempImg.style.display = 'none';
    tempImg.crossOrigin = 'anonymous';  
    tempImg.alt = promptString; 
    tempImg.src = promptString; 
    
    tempImg.onload = () => {
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false; 
      ctx.drawImage(tempImg, 0, 0, canvas.width, canvas.height);
      
      const originalImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      this.originalImages.set(id, originalImageData);
      
      let imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const bits = parseInt(this.bitsSelect.value);
      
      imageData = this.mapToColorDepth(imageData, bits);
      ctx.putImageData(imageData, 0, 0);
      
      if (bits <= 6) { 
        const uniqueColors = this.extractUniqueColors(imageData);
        const palette = this.createColorPalette(uniqueColors);
        container.appendChild(palette);
      }
      
      canvas.classList.add('loaded');
      this.loading.classList.add('hidden');
      container.dataset.loaded = 'true';  
      tempImg.remove();
    };
    
    container.appendChild(tempImg);
    return container;
  }

  transformColorDepth(imageId, bits) {
    const canvas = document.getElementById(imageId);
    const container = canvas.closest('.image-container');
    const ctx = canvas.getContext('2d');
    
    const originalImageData = this.originalImages.get(imageId);
    if (!originalImageData) return;
    
    const newImageData = new ImageData(
      new Uint8ClampedArray(originalImageData.data),
      originalImageData.width,
      originalImageData.height
    );
    
    const transformedImageData = this.mapToColorDepth(newImageData, bits);
    ctx.putImageData(transformedImageData, 0, 0);
    
    const existingPalette = container.querySelector('.color-palette');
    if (existingPalette) {
      container.removeChild(existingPalette);
    }
    
    if (bits <= 6) {
      const uniqueColors = this.extractUniqueColors(transformedImageData);
      const palette = this.createColorPalette(uniqueColors);
      container.appendChild(palette);
    }
  }

  restoreOriginalImage(imageId) {
    const canvas = document.getElementById(imageId);
    const container = canvas.closest('.image-container');
    const ctx = canvas.getContext('2d');
    
    const originalImageData = this.originalImages.get(imageId);
    if (!originalImageData) return;
    
    ctx.putImageData(originalImageData, 0, 0);
    
    const existingPalette = container.querySelector('.color-palette');
    if (existingPalette) {
      container.removeChild(existingPalette);
    }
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