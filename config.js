/*
 * ═══════════════════════════════════════════════════════════════════════════════════════════════
 * 🎨 GAME THEME CONFIGURATION
 * ═══════════════════════════════════════════════════════════════════════════════════════════════
 */

// Game Theme Configuration
class GameTheme {
  constructor() {
    this.theme = null;
    this.loadTheme();
  }

  async loadTheme() {
    try {
      const response = await fetch("./gameTheme.json");
      this.theme = await response.json();
      this.applyTheme();
    } catch (error) {
      console.warn(
        "Failed to load gameTheme.json, using default colors:",
        error
      );
      this.applyDefaultTheme();
    }
  }

  applyDefaultTheme() {
    // Default theme colors if JSON fails to load
    this.theme = {
      colors: {
        primaryColor: "#000000",
        secondaryColor: "#001122",
        lightColor: "#ffffff",
        accentColor: "#ff6b6b",
        errorColor: "#ff3366",
      },
      ui: {
        popupBackgroundColor: "rgba(0, 0, 0, 0.5)",
        popupBorderColor: "#ff6b6b",
        buttonBackgroundColor: "#ff6b6b",
        buttonHoverColor: "#ff5252",
        buttonTextColor: "#ffffff",
        buttonShadowColor: "rgba(255, 107, 107, 0.3)",
      },
      game: {
        fruitColor: "#ffffff",
        splashColor: "#ff8c00",
        bombColor: "#ff3366",
        heartColor: "#ff6b6b",
        scoreColor: "#ffffff",
        highScoreColor: "#ffd700",
      },
      gradients: {
        titleGradient1: "#ff6b6b",
        titleGradient2: "#4ecdc4",
        titleGradient3: "#45b7d1",
        startButtonGradient1: "#ff6b6b",
        startButtonGradient2: "#ff8e8e",
        restartButtonGradient1: "#4ecdc4",
        restartButtonGradient2: "#44a08d",
      },
      effects: {
        trailColor: "rgba(255, 255, 255, 0.9)",
        glowColor: "#ff6b6b",
        shadowColor: "rgba(0, 0, 0, 0.7)",
        backdropColor: "rgba(255, 255, 255, 0.1)",
      },
      css: {
        bodyBackgroundColor:
          "radial-gradient(circle at center, #001122, #000000)",
        textColor: "#ffffff",
        titleColor: "linear-gradient(45deg, #ff6b6b, #4ecdc4, #45b7d1)",
        subtitleColor: "#ffffff",
        gameOverColor: "#ff6b6b",
        finalScoreColor: "#4ecdc4",
      },
    };
    this.applyTheme();
  }

  applyTheme() {
    if (!this.theme) return;

    const root = document.documentElement;

    // Apply main colors
    if (this.theme.colors) {
      root.style.setProperty("--primary-color", this.theme.colors.primaryColor);
      root.style.setProperty(
        "--secondary-color",
        this.theme.colors.secondaryColor
      );
      root.style.setProperty("--light-color", this.theme.colors.lightColor);
      root.style.setProperty("--accent-color", this.theme.colors.accentColor);
      root.style.setProperty("--error-color", this.theme.colors.errorColor);
    }

    // Apply UI colors
    if (this.theme.ui) {
      root.style.setProperty(
        "--popup-background-color",
        this.theme.ui.popupBackgroundColor
      );
      root.style.setProperty(
        "--popup-border-color",
        this.theme.ui.popupBorderColor
      );
      root.style.setProperty(
        "--button-background-color",
        this.theme.ui.buttonBackgroundColor
      );
      root.style.setProperty(
        "--button-hover-color",
        this.theme.ui.buttonHoverColor
      );
      root.style.setProperty(
        "--button-text-color",
        this.theme.ui.buttonTextColor
      );
      root.style.setProperty(
        "--button-shadow-color",
        this.theme.ui.buttonShadowColor
      );
    }

    // Apply game colors
    if (this.theme.game) {
      root.style.setProperty("--fruit-color", this.theme.game.fruitColor);
      root.style.setProperty("--splash-color", this.theme.game.splashColor);
      root.style.setProperty("--bomb-color", this.theme.game.bombColor);
      root.style.setProperty("--heart-color", this.theme.game.heartColor);
      root.style.setProperty("--score-color", this.theme.game.scoreColor);
      root.style.setProperty(
        "--high-score-color",
        this.theme.game.highScoreColor
      );
    }

    // Apply gradient colors
    if (this.theme.gradients) {
      root.style.setProperty(
        "--title-gradient-1",
        this.theme.gradients.titleGradient1
      );
      root.style.setProperty(
        "--title-gradient-2",
        this.theme.gradients.titleGradient2
      );
      root.style.setProperty(
        "--title-gradient-3",
        this.theme.gradients.titleGradient3
      );
      root.style.setProperty(
        "--start-button-gradient-1",
        this.theme.gradients.startButtonGradient1
      );
      root.style.setProperty(
        "--start-button-gradient-2",
        this.theme.gradients.startButtonGradient2
      );
      root.style.setProperty(
        "--restart-button-gradient-1",
        this.theme.gradients.restartButtonGradient1
      );
      root.style.setProperty(
        "--restart-button-gradient-2",
        this.theme.gradients.restartButtonGradient2
      );
    }

    // Apply effect colors
    if (this.theme.effects) {
      root.style.setProperty("--trail-color", this.theme.effects.trailColor);
      root.style.setProperty("--glow-color", this.theme.effects.glowColor);
      root.style.setProperty("--shadow-color", this.theme.effects.shadowColor);
      root.style.setProperty(
        "--backdrop-color",
        this.theme.effects.backdropColor
      );
    }

    // Apply CSS colors
    if (this.theme.css) {
      root.style.setProperty(
        "--body-background-color",
        this.theme.css.bodyBackgroundColor
      );
      root.style.setProperty("--text-color", this.theme.css.textColor);
      root.style.setProperty("--title-color", this.theme.css.titleColor);
      root.style.setProperty("--subtitle-color", this.theme.css.subtitleColor);
      root.style.setProperty("--game-over-color", this.theme.css.gameOverColor);
      root.style.setProperty(
        "--final-score-color",
        this.theme.css.finalScoreColor
      );
    }

    console.log("Theme applied successfully");
  }
}

// Initialize theme
const gameTheme = new GameTheme();

// Direct asset paths - no JSON loading needed
const ASSET_IMAGES = {};

// Load images directly from paths
function createImage(src) {
  const img = new Image();
  img.src = src;
  return img;
}

// Load all fruit and bomb images directly
ASSET_IMAGES.avocado_0 = createImage("./assets/avocado.png");
ASSET_IMAGES.banana_0 = createImage("./assets/banana.png");
ASSET_IMAGES.cherry_0 = createImage("./assets/cherry.png");
ASSET_IMAGES.dragonfruit_0 = createImage("./assets/dragonfruit.png");
ASSET_IMAGES.kiwi_0 = createImage("./assets/kiwi.png");
ASSET_IMAGES.lemon_0 = createImage("./assets/lemon.png");
ASSET_IMAGES.peach_0 = createImage("./assets/peach.png");
ASSET_IMAGES.strawberry_0 = createImage("./assets/strawberry.png");
ASSET_IMAGES.bomb_0 = createImage("./assets/bomb.png");

console.log("Assets created:", Object.keys(ASSET_IMAGES));

const FRUITS = [
  "avocado_0",
  "banana_0",
  "cherry_0",
  "dragonfruit_0",
  "kiwi_0",
  "lemon_0",
  "peach_0",
  "strawberry_0",
];

const BOMBS = ["bomb_0"];
const MAX_LIVES = 3;
const SPAWN_INTERVAL = 1200;
const TRAIL = {
  WIDTH: 8,
  CAP: "round",
  JOIN: "round",
  FADE_SPEED: 0.015,
  LIFE: 1.0,
  COLOR:
    getComputedStyle(document.documentElement).getPropertyValue(
      "--trail-color"
    ) || "rgba(255, 255, 255, 0.9)",
};

const SPLASH = {
  BASE_SIZE: 20,
  SIZE_VARIATION: 5,
  LIFE: 1.0,
  FADE_SPEED: 0.008,
  COLOR:
    getComputedStyle(document.documentElement).getPropertyValue(
      "--splash-color"
    ) || "rgba(255, 200, 100, 0.7)",
};

const FRUIT = {
  RADIUS: 35,
  GRAVITY: 0.2,
};

// Export for use in script.js (ES module)
export { FRUITS, BOMBS, MAX_LIVES, SPAWN_INTERVAL, TRAIL, SPLASH, FRUIT, ASSET_IMAGES };
