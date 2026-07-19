// State Variables
const frameCount = 240;
const images = [];
let loadedCount = 0;
let targetFrame = 1;
const sequence = { frame: 1 };

// Helper to generate padded frame name
const getFramePath = index => `ezgif-frame-${index.toString().padStart(3, '0')}.jpg`;

// DOM Elements
const loader = document.getElementById('loader');
const loaderProgress = document.getElementById('loader-progress');
const loaderText = document.getElementById('loader-text');
const canvas = document.getElementById('animation-canvas');
const context = canvas.getContext('2d');

// Disable scroll initially
document.body.style.overflow = 'hidden';

// Preload all 240 images matching ezgif-frame-*.jpg in parallel for speed
function preloadImages() {
  console.log(`Starting preload of ${frameCount} frames...`);
  
  for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    img.src = getFramePath(i);
    
    img.onload = () => {
      loadedCount++;
      const percent = Math.floor((loadedCount / frameCount) * 100);
      loaderProgress.style.width = `${percent}%`;
      loaderText.innerText = `Loading Experience ${percent}%`;
      
      if (loadedCount === frameCount) {
        onPreloadComplete();
      }
    };
    
    img.onerror = () => {
      console.warn(`Failed to load frame: ${getFramePath(i)}. Continuing...`);
      loadedCount++;
      if (loadedCount === frameCount) {
        onPreloadComplete();
      }
    };
    
    images.push(img);
  }
}

// Preloading Complete
function onPreloadComplete() {
  setTimeout(() => {
    loader.classList.add('fade-out');
    document.body.style.overflow = '';
    initCanvas();
  }, 600);
}

// Canvas Setup
function initCanvas() {
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  
  // Draw the initial frame
  drawFrame(1);
  
  // Set initial scroll values
  updateScroll();
  
  // Start the render loop
  requestAnimationFrame(tick);
}

// Handle Canvas Resize (Maintain aspect ratio, cover viewport)
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  drawFrame(Math.round(sequence.frame));
}

// Draw Frame on Canvas with Object-Fit: Cover logic
function drawFrame(index) {
  const imgIndex = Math.max(1, Math.min(frameCount, index)) - 1;
  const img = images[imgIndex];
  if (!img || !img.complete || img.naturalWidth === 0) return;
  
  context.clearRect(0, 0, canvas.width, canvas.height);
  
  const imgWidth = img.naturalWidth;
  const imgHeight = img.naturalHeight;
  const imgRatio = imgWidth / imgHeight;
  const canvasRatio = canvas.width / canvas.height;
  
  let drawWidth, drawHeight, drawX, drawY;
  
  if (canvasRatio > imgRatio) {
    // Canvas is wider than image
    drawWidth = canvas.width;
    drawHeight = canvas.width / imgRatio;
    drawX = 0;
    drawY = (canvas.height - drawHeight) / 2;
  } else {
    // Canvas is taller than image
    drawWidth = canvas.height * imgRatio;
    drawHeight = canvas.height;
    drawX = (canvas.width - drawWidth) / 2;
    drawY = 0;
  }
  
  context.drawImage(img, drawX, drawY, drawWidth, drawHeight);
}

// Scroll Event Handler using getBoundingClientRect for absolute reliability
function updateScroll() {
  const scrollContainer = document.querySelector('.scroll-container');
  if (!scrollContainer) return;
  
  const rect = scrollContainer.getBoundingClientRect();
  const containerHeight = rect.height;
  const viewportHeight = window.innerHeight;
  const maxScroll = containerHeight - viewportHeight;
  
  if (maxScroll <= 0) return;
  
  // rect.top goes from 0 down to -maxScroll when scrolling down
  const currentScroll = -rect.top;
  
  let progress = currentScroll / maxScroll;
  progress = Math.max(0, Math.min(1, progress));
  
  // Calculate target frame
  targetFrame = 1 + progress * (frameCount - 1);
  
  // Update scroll progress bar width dynamically
  const scrollBar = document.getElementById('scroll-progress');
  if (scrollBar) {
    scrollBar.style.width = `${(progress * 100).toFixed(1)}%`;
  }
  
  document.title = `Frame ${Math.round(targetFrame)} / ${frameCount}`;
}

window.addEventListener('scroll', updateScroll);

// Smooth Lerp Render Loop
function tick() {
  // Lerp equation for interpolation (smooth ease-out)
  const diff = targetFrame - sequence.frame;
  sequence.frame += diff * 0.08; // 0.08 provides smooth inertia scroll
  
  // If difference is negligible, snap to target
  if (Math.abs(diff) < 0.01) {
    sequence.frame = targetFrame;
  }
  
  drawFrame(Math.round(sequence.frame));
  
  // Smoothly fade-out and slide-up the scroll headline overlay based on smooth lerped frames
  const currentFrameProgress = (sequence.frame - 1) / (frameCount - 1);
  const overlay = document.getElementById('animation-overlay');
  if (overlay) {
    // Fades out linearly by 30% progress (progress = 0.3)
    const opacity = Math.max(0, 1 - (currentFrameProgress / 0.3));
    overlay.style.opacity = opacity;
    overlay.style.transform = `translateY(${-currentFrameProgress * 80}px)`; // Glides up by 80px as it fades
    overlay.style.visibility = opacity === 0 ? 'hidden' : 'visible';
  }
  
  requestAnimationFrame(tick);
}

// Kick off Preloading
window.addEventListener('DOMContentLoaded', preloadImages);
