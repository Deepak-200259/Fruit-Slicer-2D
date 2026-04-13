/*
 * ═══════════════════════════════════════════════════════════════════════════════════════════════
 * 🎮 FRUIT SLICER GAME - MAIN SCRIPT
 * ═══════════════════════════════════════════════════════════════════════════════════════════════
 *
 * NOTE: This file runs fully client-side with no backend event tracking.
 */
import { FRUITS, BOMBS, SPAWN_INTERVAL, TRAIL, SPLASH, FRUIT, ASSET_IMAGES } from "./config.js";

// Game constants
const GAME_DURATION = 90; // 90 seconds
const POINTS_PER_FRUIT = 10;
const POINTS_PER_BOMB = -20;
const BASE_SPAWN_INTERVAL = 1800; // Starting spawn rate in ms (slower)
const MIN_SPAWN_INTERVAL = 800; // Fastest spawn rate (not too fast)
const DIFFICULTY_INCREASE_INTERVAL = 15000; // Increase difficulty every 15 seconds (slower progression)

class TrailSegment {
  constructor(x1, y1, x2, y2, ctx) {
    this.x1 = x1;
    this.y1 = y1;
    this.x2 = x2;
    this.y2 = y2;
    this.ctx = ctx;
    this.life = TRAIL.LIFE;
    this.fadeSpeed = TRAIL.FADE_SPEED; // Slightly slower fade for segments
    this.isActive = true;
  }

  update() {
    this.life -= this.fadeSpeed;
    if (this.life <= 0) {
      this.isActive = false;
    }
  }

  draw() {
    if (!this.isActive) return;

    this.ctx.save();
    this.ctx.globalAlpha = this.life;
    this.ctx.strokeStyle = TRAIL.COLOR;
    this.ctx.lineWidth = TRAIL.WIDTH; // Thicker lines for better visibility
    this.ctx.lineCap = TRAIL.CAP;
    this.ctx.lineJoin = TRAIL.JOIN;
    this.ctx.beginPath();
    this.ctx.moveTo(this.x1, this.y1);
    this.ctx.lineTo(this.x2, this.y2);
    this.ctx.stroke();
    this.ctx.restore();
  }
}

class Splash {
  constructor(x, y, ctx, color = null) {
    this.x = x;
    this.y = y;
    this.ctx = ctx;
    this.life = 1.2; // Longer life for better effect
    this.fadeSpeed = 0.012;
    this.isActive = true;
    this.color = color || this.getRandomFruitColor();

    // Create juice droplets that fly outward and fall with gravity
    this.droplets = [];
    const numDroplets = 15 + Math.floor(Math.random() * 10); // 15-25 droplets

    for (let i = 0; i < numDroplets; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 6; // Fast initial burst
      const size = 3 + Math.random() * 6;

      this.droplets.push({
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2, // Slight upward bias
        size: size,
        gravity: 0.15 + Math.random() * 0.1,
        alpha: 1,
      });
    }

    // Create a burst ring effect
    this.ringRadius = 0;
    this.ringMaxRadius = 40 + Math.random() * 20;
    this.ringSpeed = 4;

    // Slice line effect
    this.sliceLength = 0;
    this.sliceMaxLength = 60;
    this.sliceAngle = Math.random() * Math.PI;
  }

  getRandomFruitColor() {
    const colors = [
      '#FF6B6B', // Red (strawberry)
      '#FFE66D', // Yellow (lemon/banana)
      '#4ECDC4', // Teal (kiwi)
      '#FF8C42', // Orange (peach)
      '#95E1D3', // Light green (avocado)
      '#F38181', // Pink (dragonfruit)
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  update() {
    this.life -= this.fadeSpeed;

    // Update droplets with gravity
    this.droplets.forEach((droplet) => {
      droplet.x += droplet.vx;
      droplet.y += droplet.vy;
      droplet.vy += droplet.gravity; // Gravity pulls down
      droplet.vx *= 0.98; // Air resistance
      droplet.alpha = this.life;
      droplet.size *= 0.99; // Shrink slightly
    });

    // Expand ring
    if (this.ringRadius < this.ringMaxRadius) {
      this.ringRadius += this.ringSpeed;
    }

    // Expand slice line
    if (this.sliceLength < this.sliceMaxLength) {
      this.sliceLength += 8;
    }

    if (this.life <= 0) {
      this.isActive = false;
    }
  }

  draw() {
    if (!this.isActive) return;

    this.ctx.save();
    this.ctx.translate(this.x, this.y);

    // Draw expanding ring
    if (this.ringRadius < this.ringMaxRadius) {
      this.ctx.globalAlpha = (1 - this.ringRadius / this.ringMaxRadius) * 0.5;
      this.ctx.strokeStyle = this.color;
      this.ctx.lineWidth = 3;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, this.ringRadius, 0, Math.PI * 2);
      this.ctx.stroke();
    }

    // Draw slice line
    this.ctx.globalAlpha = this.life * 0.8;
    this.ctx.strokeStyle = '#FFFFFF';
    this.ctx.lineWidth = 4;
    this.ctx.lineCap = 'round';
    this.ctx.shadowColor = this.color;
    this.ctx.shadowBlur = 10;
    this.ctx.beginPath();
    this.ctx.moveTo(
      -Math.cos(this.sliceAngle) * this.sliceLength,
      -Math.sin(this.sliceAngle) * this.sliceLength
    );
    this.ctx.lineTo(
      Math.cos(this.sliceAngle) * this.sliceLength,
      Math.sin(this.sliceAngle) * this.sliceLength
    );
    this.ctx.stroke();
    this.ctx.shadowBlur = 0;

    // Draw juice droplets
    this.droplets.forEach((droplet) => {
      if (droplet.alpha > 0 && droplet.size > 0.5) {
        this.ctx.globalAlpha = droplet.alpha * 0.7;
        this.ctx.fillStyle = this.color;
        this.ctx.beginPath();
        this.ctx.arc(droplet.x, droplet.y, droplet.size, 0, Math.PI * 2);
        this.ctx.fill();

        // Add highlight to droplet
        this.ctx.globalAlpha = droplet.alpha * 0.4;
        this.ctx.fillStyle = '#FFFFFF';
        this.ctx.beginPath();
        this.ctx.arc(droplet.x - droplet.size * 0.3, droplet.y - droplet.size * 0.3, droplet.size * 0.3, 0, Math.PI * 2);
        this.ctx.fill();
      }
    });

    this.ctx.restore();
  }
}

// Bomb explosion effect
class BombExplosion {
  constructor(x, y, ctx, game) {
    this.x = x;
    this.y = y;
    this.ctx = ctx;
    this.game = game;
    this.life = 1.0;
    this.fadeSpeed = 0.025;
    this.isActive = true;

    // Create explosion particles
    this.particles = [];
    const numParticles = 30 + Math.floor(Math.random() * 15);

    for (let i = 0; i < numParticles; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 4 + Math.random() * 8;
      const isSmoke = Math.random() > 0.6;

      this.particles.push({
        x: 0,
        y: 0,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: isSmoke ? 8 + Math.random() * 15 : 3 + Math.random() * 5,
        gravity: isSmoke ? -0.05 : 0.2, // Smoke rises, sparks fall
        type: isSmoke ? 'smoke' : 'spark',
        alpha: 1,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.2,
      });
    }

    // Flash effect
    this.flashRadius = 0;
    this.flashMaxRadius = 80;

    // Trigger screen shake
    this.triggerScreenShake();
  }

  triggerScreenShake() {
    const canvas = this.ctx.canvas;
    const intensity = 8;
    const duration = 300;
    const startTime = Date.now();

    const shake = () => {
      const elapsed = Date.now() - startTime;
      if (elapsed < duration) {
        const decay = 1 - elapsed / duration;
        const offsetX = (Math.random() - 0.5) * intensity * decay;
        const offsetY = (Math.random() - 0.5) * intensity * decay;
        canvas.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
        requestAnimationFrame(shake);
      } else {
        canvas.style.transform = '';
      }
    };
    shake();
  }

  update() {
    this.life -= this.fadeSpeed;

    // Update particles
    this.particles.forEach((particle) => {
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vy += particle.gravity;
      particle.vx *= 0.96;
      particle.alpha = this.life;
      particle.rotation += particle.rotationSpeed;

      if (particle.type === 'smoke') {
        particle.size *= 1.02; // Smoke expands
      } else {
        particle.size *= 0.97; // Sparks shrink
      }
    });

    // Flash expands quickly
    if (this.flashRadius < this.flashMaxRadius) {
      this.flashRadius += 12;
    }

    if (this.life <= 0) {
      this.isActive = false;
    }
  }

  draw() {
    if (!this.isActive) return;

    this.ctx.save();
    this.ctx.translate(this.x, this.y);

    // Draw flash/shockwave
    if (this.flashRadius < this.flashMaxRadius) {
      const flashAlpha = (1 - this.flashRadius / this.flashMaxRadius) * 0.6;

      // Inner bright flash
      const gradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, this.flashRadius);
      gradient.addColorStop(0, `rgba(255, 200, 100, ${flashAlpha})`);
      gradient.addColorStop(0.5, `rgba(255, 100, 50, ${flashAlpha * 0.5})`);
      gradient.addColorStop(1, `rgba(100, 50, 50, 0)`);

      this.ctx.fillStyle = gradient;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, this.flashRadius, 0, Math.PI * 2);
      this.ctx.fill();

      // Shockwave ring
      this.ctx.globalAlpha = flashAlpha;
      this.ctx.strokeStyle = '#FF6B35';
      this.ctx.lineWidth = 4;
      this.ctx.beginPath();
      this.ctx.arc(0, 0, this.flashRadius * 0.8, 0, Math.PI * 2);
      this.ctx.stroke();
    }

    // Draw particles
    this.particles.forEach((particle) => {
      if (particle.alpha > 0 && particle.size > 0.5) {
        this.ctx.save();
        this.ctx.translate(particle.x, particle.y);
        this.ctx.rotate(particle.rotation);

        if (particle.type === 'smoke') {
          // Smoke puffs
          this.ctx.globalAlpha = particle.alpha * 0.4;
          const smokeGradient = this.ctx.createRadialGradient(0, 0, 0, 0, 0, particle.size);
          smokeGradient.addColorStop(0, 'rgba(80, 80, 80, 0.8)');
          smokeGradient.addColorStop(1, 'rgba(50, 50, 50, 0)');
          this.ctx.fillStyle = smokeGradient;
          this.ctx.beginPath();
          this.ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
          this.ctx.fill();
        } else {
          // Sparks/embers
          this.ctx.globalAlpha = particle.alpha * 0.9;
          const sparkColor = Math.random() > 0.5 ? '#FF6B35' : '#FFD93D';
          this.ctx.fillStyle = sparkColor;
          this.ctx.shadowColor = sparkColor;
          this.ctx.shadowBlur = 5;
          this.ctx.beginPath();
          this.ctx.arc(0, 0, particle.size, 0, Math.PI * 2);
          this.ctx.fill();
          this.ctx.shadowBlur = 0;
        }

        this.ctx.restore();
      }
    });

    this.ctx.restore();
  }
}

class SlicedFruit {
  constructor(
    x,
    y,
    image,
    ctx,
    canvasHeight,
    isLeftHalf = true,
    canvasWidth = 800
  ) {
    // Ensure we have valid coordinates
    this.x = isNaN(x) ? 0 : x;
    this.y = isNaN(y) ? 0 : y;
    this.radius = FRUIT.RADIUS;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 0.1;
    this.ctx = ctx;
    this.canvasHeight = canvasHeight;
    this.canvasWidth = canvasWidth;
    this.isActive = true;
    this.isLeftHalf = isLeftHalf;
    this.image = image;
    this.isSliced = true; // Mark as sliced so it can't be sliced again

    // Different physics for each half with center direction
    this.gravity = FRUIT.GRAVITY;
    const centerX = canvasWidth / 2;
    const distanceFromCenter = centerX - x;
    const centerForce = distanceFromCenter * 0.005; // Weaker center force for sliced fruits
    const sideForce = isLeftHalf ? -1.5 : 1.5; // Left half goes left, right half goes right
    const randomDrift = (Math.random() - 0.5) * 1;
    this.vx = centerForce + sideForce + randomDrift;

    // Use the validated y position for velocity calculation
    const validY = this.y;
    this.vy =
      -Math.sqrt(2 * this.gravity * Math.abs(validY - canvasHeight / 2)) -
      Math.random() * 2;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity;
    this.rotation += this.rotationSpeed;

    if (this.y > this.canvasHeight + 100) this.isActive = false;
  }

  draw() {
    if (!this.image) return;

    // Wait for image to load before drawing
    const imgWidth = this.image.naturalWidth || this.image.width;
    const imgHeight = this.image.naturalHeight || this.image.height;

    // Skip drawing if image hasn't loaded yet
    if (!imgWidth || !imgHeight) return;

    this.ctx.save();
    this.ctx.translate(this.x, this.y);
    this.ctx.rotate(this.rotation);

    // Calculate dimensions maintaining aspect ratio
    const aspectRatio = imgWidth / imgHeight;

    let drawWidth, drawHeight;
    if (aspectRatio >= 1) {
      // Wider than tall
      drawWidth = this.radius * 2;
      drawHeight = drawWidth / aspectRatio;
    } else {
      // Taller than wide
      drawHeight = this.radius * 2;
      drawWidth = drawHeight * aspectRatio;
    }

    // Create clipping path for half of the fruit
    this.ctx.beginPath();
    if (this.isLeftHalf) {
      this.ctx.rect(-drawWidth / 2, -drawHeight / 2, drawWidth / 2, drawHeight);
    } else {
      this.ctx.rect(0, -drawHeight / 2, drawWidth / 2, drawHeight);
    }
    this.ctx.clip();

    this.ctx.drawImage(
      this.image,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight
    );
    this.ctx.restore();
  }
}

class Fruit {
  constructor(
    x,
    y,
    type,
    ctx,
    canvasHeight,
    assets,
    canvasWidth = 800,
    game = null
  ) {
    this.x = x;
    this.y = y;
    this.radius = FRUIT.RADIUS;
    this.rotation = Math.random() * Math.PI * 2;
    this.rotationSpeed = (Math.random() - 0.5) * 0.05;
    this.type = type;
    this.ctx = ctx;
    this.canvasHeight = canvasHeight;
    this.canvasWidth = canvasWidth;
    this.game = game; // Reference to game for creating splashes
    this.isActive = true;
    this.isSliced = false; // Track if this fruit has been sliced

    // Calculate center-directed horizontal velocity
    const centerX = canvasWidth / 2;
    const distanceFromCenter = centerX - x;
    const centerForce = distanceFromCenter * 0.01; // Adjust this multiplier to control center pull strength
    const randomDrift = (Math.random() - 0.5) * 1; // Reduced random drift
    this.vx = centerForce + randomDrift;

    // Smooth upward arc calculation
    this.gravity = FRUIT.GRAVITY;
    // Target height ~ canvas center
    const targetHeight = canvasHeight / 2;
    // Using physics formula: vy = sqrt(2 * g * h)
    this.vy = -Math.sqrt(2 * this.gravity * (y - targetHeight));

    // Slight random variation
    this.vy -= Math.random() * 2;

    // Assign image
    if (type === "fruit") {
      this.image =
        assets.fruits[Math.floor(Math.random() * assets.fruits.length)];
    } else {
      this.image =
        assets.bombs[Math.floor(Math.random() * assets.bombs.length)];
    }
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += this.gravity; // smooth falling
    this.rotation += this.rotationSpeed;

    if (this.y > this.canvasHeight + 100) this.isActive = false;
  }

  draw() {
    if (!this.image) return;

    // Wait for image to load before drawing
    const imgWidth = this.image.naturalWidth || this.image.width;
    const imgHeight = this.image.naturalHeight || this.image.height;

    // Skip drawing if image hasn't loaded yet
    if (!imgWidth || !imgHeight) return;

    this.ctx.save();
    this.ctx.translate(this.x, this.y);
    this.ctx.rotate(this.rotation);

    // Calculate dimensions maintaining aspect ratio
    const aspectRatio = imgWidth / imgHeight;

    let drawWidth, drawHeight;
    if (aspectRatio >= 1) {
      // Wider than tall
      drawWidth = this.radius * 2;
      drawHeight = drawWidth / aspectRatio;
    } else {
      // Taller than wide
      drawHeight = this.radius * 2;
      drawWidth = drawHeight * aspectRatio;
    }

    this.ctx.drawImage(
      this.image,
      -drawWidth / 2,
      -drawHeight / 2,
      drawWidth,
      drawHeight
    );
    this.ctx.restore();
  }

  // Method to slice the fruit into two halves
  slice() {
    if (this.isSliced || this.type !== "fruit") return [];
    // Capture the current position at the moment of slicing
    const sliceX = this.x;
    const sliceY = this.y;
    // Validate the captured position
    if (isNaN(sliceX) || isNaN(sliceY)) {
      console.warn("Invalid fruit position during slicing:", {
        x: sliceX,
        y: sliceY,
      });
      return [];
    }
    this.isSliced = true;
    this.isActive = false; // Remove the original fruit
    // Create two sliced halves using the captured position
    const leftHalf = new SlicedFruit(
      sliceX - 10, // Slight offset to the left
      sliceY,
      this.image,
      this.ctx,
      this.canvasHeight,
      true,
      this.canvasWidth
    );
    const rightHalf = new SlicedFruit(
      sliceX + 10, // Slight offset to the right
      sliceY,
      this.image,
      this.ctx,
      this.canvasHeight,
      false,
      this.canvasWidth
    );
    // Create splash effect at the slice position
    if (this.game) {
      const splash = new Splash(sliceX, sliceY, this.ctx);
      this.game.splashes.push(splash);
    }
    return [leftHalf, rightHalf];
  }
}

class InputHandler {
  constructor(game) {
    this.game = game;
    this.isDragging = false; // track mouse/touch state
    this.lastX = null;
    this.lastY = null;
    this.swipeStartTime = null;

    // Mouse events
    game.canvas.addEventListener("mousedown", (e) => {
      this.isDragging = true;
      this.lastX = e.offsetX;
      this.lastY = e.offsetY;
      this.swipeStartTime = Date.now();

    });

    game.canvas.addEventListener("mouseup", (e) => {
      this.isDragging = false;


      this.lastX = null;
      this.lastY = null;
      this.swipeStartTime = null;
    });

    game.canvas.addEventListener("mousemove", (e) => {
      if (this.isDragging) this.handleSwipe(e.offsetX, e.offsetY, 'mousemove');
    });

    // Touch events
    game.canvas.addEventListener("touchstart", (e) => {
      this.isDragging = true;
      const touch = e.touches[0];
      const rect = game.canvas.getBoundingClientRect();
      this.lastX = touch.clientX - rect.left;
      this.lastY = touch.clientY - rect.top;
      this.swipeStartTime = Date.now();

    });

    game.canvas.addEventListener("touchend", (e) => {
      this.isDragging = false;


      this.lastX = null;
      this.lastY = null;
      this.swipeStartTime = null;
    });

    game.canvas.addEventListener("touchmove", (e) => {
      if (!this.isDragging) return;
      const touch = e.touches[0];
      const rect = game.canvas.getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      this.handleSwipe(x, y, 'touchmove');
    });
  }

  handleSwipe(x, y, inputType) {
    // Don't allow interactions during game over
    if (!this.game.playing) return;

    const ctx = this.game.ctx;
    if (!this.lastX) {
      this.lastX = x;
      this.lastY = y;
      return;
    }


    // Create trail segment for the swipe
    const segment = new TrailSegment(this.lastX, this.lastY, x, y, ctx);
    this.game.trailSegments.push(segment);

    // Check collision with fruits
    for (let i = this.game.fruits.length - 1; i >= 0; i--) {
      const f = this.game.fruits[i];
      const dist = Math.hypot(f.x - x, f.y - y);
      if (dist < f.radius && f.isActive && !f.isSliced) {
        if (f.type === "fruit") {
          // Slice the fruit instead of just removing it
          const slicedHalves = f.slice();
          this.game.slicedFruits.push(...slicedHalves);
          this.game.addScore(POINTS_PER_FRUIT, f.x, f.y);

        } else {
          // Bomb hit - deduct points (don't end game)
          f.isSliced = true;
          f.isActive = false;
          this.game.addScore(POINTS_PER_BOMB, f.x, f.y);

          // Create bomb explosion effect
          const explosion = new BombExplosion(f.x, f.y, this.game.ctx, this.game);
          this.game.bombExplosions.push(explosion);

        }
      }
    }

    this.lastX = x;
    this.lastY = y;
  }
}

class Game {
  constructor(canvas, assets) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.fruits = [];
    this.slicedFruits = []; // Array to store sliced fruit halves
    this.trailSegments = []; // Array to store trail segments
    this.splashes = []; // Array to store splash effects
    this.bombExplosions = []; // Array to store bomb explosion effects
    this.score = 0;
    this.highScore = this.getHighScore(); // Load high score from localStorage
    this.playing = false; // Game starts paused
    this.gameStarted = false; // Track if game has been started
    this.gameOverReason = null; // Reason for game over
    this.gameOverShown = false; // Prevent repeated game-over handling per frame
    this.assets = assets;

    // Time-based game settings
    this.timeRemaining = GAME_DURATION; // 90 seconds
    this.gameTimerInterval = null;
    this.difficultyLevel = 1;
    this.currentSpawnInterval = BASE_SPAWN_INTERVAL;
    this.bombProbability = 0.08; // Starting bomb probability (8%)

    this.input = new InputHandler(this);
    this.spawnInterval = null;
    this.difficultyInterval = null;
    this.setupEventListeners();
    this.updateHighScoreDisplay();
    this.animate();
  }

  // High Score Management
  getHighScore() {
    const stored = localStorage.getItem("fruitNinjaHighScore");
    return stored ? parseInt(stored, 10) : 0;
  }

  setHighScore(score) {
    if (score > this.highScore) {
      this.highScore = score;
      localStorage.setItem("fruitNinjaHighScore", score.toString());
      this.updateHighScoreDisplay();
      return true; // New high score!
    }
    return false;
  }

  updateHighScoreDisplay() {
    // High score is stored in localStorage but not displayed in the new UI
    // This is kept for compatibility with event tracking
  }

  updateScore(newScore) {
    this.score = Math.max(0, newScore); // Score can't go below 0
    const scoreElement = document.getElementById("currentScore");
    if (scoreElement) {
      scoreElement.textContent = this.score;
    }

    // Check for new high score
    if (this.setHighScore(this.score)) {
      // Visual feedback for new high score
      this.showNewHighScoreEffect();
      console.log("New high score!", this.highScore);
    }
  }

  // Add score with visual popup effect
  addScore(points, x, y) {
    const oldScore = this.score;
    this.updateScore(this.score + points);

    // Show floating score popup
    this.showScorePopup(points, x, y);
  }

  // Show floating score popup at position
  showScorePopup(points, x, y) {
    const popup = document.createElement('div');
    popup.className = `score-popup ${points > 0 ? 'positive' : 'negative'}`;
    popup.textContent = points > 0 ? `+${points}` : `${points}`;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    document.body.appendChild(popup);

    // Remove popup after animation
    setTimeout(() => {
      popup.remove();
    }, 800);
  }

  showNewHighScoreEffect() {
    // Add a temporary visual effect for new high score
    const scoreDisplayElement = document.getElementById("scoreDisplay");
    if (scoreDisplayElement) {
      scoreDisplayElement.classList.add("pulse");

      // Reset after animation
      setTimeout(() => {
        scoreDisplayElement.classList.remove("pulse");
      }, 400);
    }
  }

  // Timer methods
  startTimer() {
    this.updateTimerDisplay();

    this.gameTimerInterval = setInterval(() => {
      if (!this.playing) return;

      this.timeRemaining--;
      this.updateTimerDisplay();

      if (this.timeRemaining <= 0) {
        this.playing = false;
        this.gameOverReason = "time_up";
      }
    }, 1000);
  }

  updateTimerDisplay() {
    const timerValueElement = document.getElementById("currentTime");
    const timerDisplayElement = document.getElementById("timerDisplay");
    if (!timerValueElement) return;

    const minutes = Math.floor(this.timeRemaining / 60);
    const seconds = this.timeRemaining % 60;
    timerValueElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    // Update timer styling based on time remaining
    if (timerDisplayElement) {
      timerDisplayElement.classList.remove('warning', 'danger');
      if (this.timeRemaining <= 10) {
        timerDisplayElement.classList.add('danger');
      } else if (this.timeRemaining <= 30) {
        timerDisplayElement.classList.add('warning');
      }
    }
  }

  stopTimer() {
    if (this.gameTimerInterval) {
      clearInterval(this.gameTimerInterval);
      this.gameTimerInterval = null;
    }
  }

  // Progressive difficulty
  startDifficultyProgression() {
    this.difficultyInterval = setInterval(() => {
      if (!this.playing) return;

      this.difficultyLevel++;

      // Decrease spawn interval gradually (spawn a bit faster)
      this.currentSpawnInterval = Math.max(
        MIN_SPAWN_INTERVAL,
        BASE_SPAWN_INTERVAL - (this.difficultyLevel - 1) * 150
      );

      // Slightly increase bomb probability (max 20%)
      this.bombProbability = Math.min(0.20, 0.08 + (this.difficultyLevel - 1) * 0.02);

      // Restart spawn loop with new interval
      this.restartSpawnLoop();

      console.log(`Difficulty increased to level ${this.difficultyLevel}: spawn=${this.currentSpawnInterval}ms, bombs=${(this.bombProbability * 100).toFixed(0)}%`);
    }, DIFFICULTY_INCREASE_INTERVAL);
  }

  stopDifficultyProgression() {
    if (this.difficultyInterval) {
      clearInterval(this.difficultyInterval);
      this.difficultyInterval = null;
    }
  }

  restartSpawnLoop() {
    if (this.spawnInterval) {
      clearInterval(this.spawnInterval);
    }
    this.spawnLoop();
  }

  setupEventListeners() {
    const restartBtn = document.getElementById("restartBtn");
    if (restartBtn) {
      restartBtn.addEventListener("click", () => {
        this.restartGame();
      });
    }
  }

  startCountdown() {
    const countdownOverlay = document.getElementById("countdownOverlay");
    const countdownNumber = document.getElementById("countdownNumber");

    if (!countdownOverlay || !countdownNumber) {
      // If countdown elements don't exist, start game immediately
      this.startGame();
      return;
    }

    // Show countdown overlay
    countdownOverlay.classList.remove("hidden");
    let count = 3;
    countdownNumber.textContent = count.toString();
    countdownNumber.style.animation = "none";
    countdownNumber.offsetHeight; // Trigger reflow
    countdownNumber.style.animation = "countdownPulse 0.5s ease-out";

    const countdownInterval = setInterval(() => {
      count--;
      if (count > 0) {
        countdownNumber.style.animation = "none";
        countdownNumber.offsetHeight; // Trigger reflow
        countdownNumber.style.animation = "countdownPulse 0.5s ease-out";
        countdownNumber.textContent = count.toString();
      } else if (count === 0) {
        countdownNumber.style.animation = "none";
        countdownNumber.offsetHeight; // Trigger reflow
        countdownNumber.style.animation = "countdownPulse 0.5s ease-out";
        countdownNumber.textContent = "GO!";
      } else {
        // Hide countdown and start game
        clearInterval(countdownInterval);
        countdownOverlay.classList.add("hidden");
        this.startGame();
      }
    }, 700);
  }

  startGame() {
    // Show game UI elements
    const scoreDisplay = document.getElementById("scoreDisplay");
    const timerDisplay = document.getElementById("timerDisplay");
    if (scoreDisplay) scoreDisplay.classList.remove("hidden");
    if (timerDisplay) timerDisplay.classList.remove("hidden");

    this.playing = true;
    this.gameStarted = true;
    this.gameOverReason = null;
    this.gameOverShown = false;

    // Start timer and difficulty progression
    this.startTimer();
    this.startDifficultyProgression();
    this.spawnLoop();
  }

  restartGame() {
    // Stop all intervals
    this.stopTimer();
    this.stopDifficultyProgression();
    if (this.spawnInterval) {
      clearInterval(this.spawnInterval);
      this.spawnInterval = null;
    }

    // Hide game over screen if visible
    const gameOverScreen = document.getElementById("gameOverScreen");
    if (gameOverScreen) {
      gameOverScreen.classList.add("hidden");
    }

    // Reset game state
    this.fruits = [];
    this.slicedFruits = [];
    this.trailSegments = [];
    this.splashes = [];
    this.bombExplosions = [];
    this.score = 0;
    this.timeRemaining = GAME_DURATION;
    this.difficultyLevel = 1;
    this.currentSpawnInterval = BASE_SPAWN_INTERVAL;
    this.bombProbability = 0.08;
    this.playing = false;
    this.gameStarted = false;
    this.gameOverReason = null;
    this.gameOverShown = false;

    // Update displays
    const scoreElement = document.getElementById("currentScore");
    if (scoreElement) {
      scoreElement.textContent = this.score;
    }
    this.updateTimerDisplay();

    // Start countdown for new game
    this.startCountdown();
  }

  showGameOver() {
    if (this.gameOverShown) return;
    this.gameOverShown = true;

    // Stop timers
    this.stopTimer();
    this.stopDifficultyProgression();
    if (this.spawnInterval) {
      clearInterval(this.spawnInterval);
      this.spawnInterval = null;
    }

    // Hide game UI elements
    const scoreDisplay = document.getElementById("scoreDisplay");
    const timerDisplay = document.getElementById("timerDisplay");
    if (scoreDisplay) scoreDisplay.classList.add("hidden");
    if (timerDisplay) timerDisplay.classList.add("hidden");

    // Show game over screen with final score
    const gameOverScreen = document.getElementById("gameOverScreen");
    const finalScoreElement = document.getElementById("finalScore");
    if (finalScoreElement) {
      finalScoreElement.textContent = this.score;
    }
    if (gameOverScreen) {
      gameOverScreen.classList.remove("hidden");
    }
  }

  spawnLoop() {
    this.spawnInterval = setInterval(() => {
      if (!this.playing) return;

      // Calculate responsive spawn area (80% on larger screens, 100% on smaller screens)
      const screenWidth = this.canvas.width;
      const spawnWidth = screenWidth > 800 ? screenWidth * 0.8 : screenWidth;
      const spawnOffset = (screenWidth - spawnWidth) / 2;

      // Spawn 1-4 fruits based on difficulty level
      // Level 1-2: 1 fruit, Level 3-4: 2 fruits, Level 5-6: 3 fruits, Level 7+: 4 fruits
      const spawnCount = Math.min(4, 1 + Math.floor(this.difficultyLevel / 2));

      // Divide spawn area into zones to ensure different positions
      const zoneWidth = spawnWidth / spawnCount;

      for (let i = 0; i < spawnCount; i++) {
        // Spawn fruits in different zones (with slight delay between multiple spawns)
        setTimeout(() => {
          if (!this.playing) return;

          // Calculate x position within this fruit's zone (with some randomness)
          const zoneStart = spawnOffset + (i * zoneWidth);
          const zoneEnd = zoneStart + zoneWidth;
          // Add padding to avoid spawning at exact zone edges
          const padding = zoneWidth * 0.1;
          const x = zoneStart + padding + Math.random() * (zoneWidth - padding * 2);

          const type = Math.random() < this.bombProbability ? "bomb" : "fruit";
          const fruit = new Fruit(
            x,
            this.canvas.height + 60,
            type,
            this.ctx,
            this.canvas.height,
            this.assets,
            this.canvas.width, // Pass canvas width for center calculation
            this // Pass game reference for splash creation
          );
          this.fruits.push(fruit);

        }, i * 150); // Stagger spawns by 150ms for smoother appearance
      }
    }, this.currentSpawnInterval);
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Only show game over if game was started and is no longer playing
    if (!this.playing && this.gameStarted) {
      this.showGameOver();
      requestAnimationFrame(() => this.animate());
      return;
    }
    // If game hasn't started yet, don't do anything
    if (!this.gameStarted) {
      requestAnimationFrame(() => this.animate());
      return;
    }
    // Update & draw fruits (no penalty for missing fruits in time-based mode)
    this.fruits = this.fruits.filter((f) => f.isActive);

    this.fruits.forEach((f) => {
      f.update();
      f.draw();
    });
    // Update & draw sliced fruits
    this.slicedFruits = this.slicedFruits.filter((f) => f.isActive);
    this.slicedFruits.forEach((f) => {
      f.update();
      f.draw();
    });

    // Update & draw trail segments
    this.trailSegments = this.trailSegments.filter((t) => t.isActive);
    this.trailSegments.forEach((t) => {
      t.update();
      t.draw();
    });
    // Update & draw splashes
    this.splashes = this.splashes.filter((s) => s.isActive);
    this.splashes.forEach((s) => {
      s.update();
      s.draw();
    });

    // Update & draw bomb explosions
    this.bombExplosions = this.bombExplosions.filter((e) => e.isActive);
    this.bombExplosions.forEach((e) => {
      e.update();
      e.draw();
    });

    requestAnimationFrame(() => this.animate());
  }
}

// Initialize game directly - assets are loaded synchronously in config.js
function initGame() {
  const canvas = document.getElementById("gameCanvas");

  // Function to resize canvas to fill screen
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  // Initial resize
  resizeCanvas();

  // Handle window resize and orientation change
  window.addEventListener('resize', resizeCanvas);
  window.addEventListener('orientationchange', () => {
    setTimeout(resizeCanvas, 100); // Delay to ensure new dimensions are available
  });

  // Prevent default touch behaviors that cause scrolling
  document.body.addEventListener('touchmove', (e) => {
    e.preventDefault();
  }, { passive: false });

  // Prevent double-tap zoom
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      e.preventDefault();
    }
    lastTouchEnd = now;
  }, { passive: false });

  // Prevent long-press context menu
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });

  // Prevent touch callout (iOS long press)
  document.addEventListener('touchstart', (e) => {
    if (e.touches.length > 1) {
      e.preventDefault(); // Prevent pinch zoom
    }
  }, { passive: false });

  // Prevent gesture events (Safari)
  document.addEventListener('gesturestart', (e) => {
    e.preventDefault();
  });
  document.addEventListener('gesturechange', (e) => {
    e.preventDefault();
  });
  document.addEventListener('gestureend', (e) => {
    e.preventDefault();
  });

  // Collect fruit and bomb images directly from ASSET_IMAGES
  const fruits = FRUITS.map(name => ASSET_IMAGES[name]).filter(Boolean);
  const bombs = BOMBS.map(name => ASSET_IMAGES[name]).filter(Boolean);

  console.log(`Game initialized with ${fruits.length} fruits and ${bombs.length} bombs`);

  const game = new Game(canvas, { fruits, bombs });
  game.startCountdown();
}

// Start game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGame);
} else {
  initGame();
}
