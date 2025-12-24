// ==================== GAME STATE ====================
let gameState = {
    isRunning: false,
    isPaused: false,
    score: 0,
    lives: 3,
    maxLives: 3,
    currentShape: SHAPES.CUBE,
    walls: [],
    wallLabels: new Map(),
    isInvulnerable: false,
    isBouncing: false,
    currentTargetWord: null,
    currentTargetShape: null,
    isListening: false,
    speechRecognizer: null,
    activeWall: null, // Track which wall is currently active for voice recognition
    recognitionSeq: 0 // Monotonic id to ignore stale speech callbacks
};

// ==================== THREE.JS VARIABLES ====================
let scene, camera, renderer;
let player, playerMesh;
let floor, floorTexture;
let clock;
let wallSpawnTimeout;

// ==================== DOM ELEMENTS ====================
let scoreDisplay;
let currentShapeDisplay;
let gameOverScreen;
let finalScoreDisplay;
let startScreen;
let pauseScreen;
let wallLabelsContainer;
let targetWordDisplay;
let accuracyDisplay;
let debugStatus;
let debugHeard;
let debugScore;
let debugExpected;
let debugError;

// Initialize DOM elements after page loads
function initDOMElements() {
    scoreDisplay = document.getElementById('score');
    currentShapeDisplay = document.getElementById('current-shape');
    gameOverScreen = document.getElementById('game-over');
    finalScoreDisplay = document.getElementById('final-score');
    startScreen = document.getElementById('start-screen');
    pauseScreen = document.getElementById('pause-screen');
    wallLabelsContainer = document.getElementById('wall-labels');
    targetWordDisplay = document.getElementById('target-word');
    accuracyDisplay = document.getElementById('accuracy-display');
    debugStatus = document.getElementById('debug-status');
    debugHeard = document.getElementById('debug-heard');
    debugScore = document.getElementById('debug-score');
    debugExpected = document.getElementById('debug-expected');
    debugError = document.getElementById('debug-error');
}
