// ==================== MAIN GAME MODULE ====================

// Level names mapping
const LEVEL_NAMES = {
    1: 'Easy',
    2: 'Moderate',
    3: 'Tricky',
    4: 'Hard',
    5: 'Expert'
};

function init() {
    // Initialize DOM elements
    initDOMElements();
    
    // Initialize Three.js scene
    initScene();

    // Event listeners
    window.addEventListener('resize', onWindowResize);
    window.addEventListener('keydown', onKeyDown);
    document.getElementById('restart-btn').addEventListener('click', restartGame);
    document.getElementById('resume-btn').addEventListener('click', resumeGame);
    document.getElementById('quit-btn').addEventListener('click', quitToMenu);
    document.getElementById('menu-btn').addEventListener('click', quitToMenu);
    
    // Level selection listeners - clicking a level starts the game
    initLevelSelection();
}

function initLevelSelection() {
    const levelButtons = document.querySelectorAll('.level-btn');
    console.log('[GAME] Found level buttons:', levelButtons.length);
    
    if (levelButtons.length === 0) {
        console.error('[GAME] No level buttons found!');
        return;
    }
    
    // Update preview words for initial level
    updateLevelPreview(currentLevel);
    
    levelButtons.forEach((btn, index) => {
        console.log('[GAME] Setting up level button', index + 1, 'data-level:', btn.dataset.level);
        
        // Hover to preview words
        btn.addEventListener('mouseenter', () => {
            const level = parseInt(btn.dataset.level);
            updateLevelPreview(level);
        });
        
        // Mouse leave - return to selected level preview
        btn.addEventListener('mouseleave', () => {
            updateLevelPreview(currentLevel);
        });
        
        // Click to select level AND start game
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('[GAME] Level button clicked! Level:', btn.dataset.level);
            
            // Remove selected from all buttons
            levelButtons.forEach(b => b.classList.remove('selected'));
            // Add selected to clicked button
            btn.classList.add('selected');
            // Update current level
            currentLevel = parseInt(btn.dataset.level);
            console.log('[GAME] Level selected:', currentLevel);
            // Start the game immediately
            startGame();
        });
    });
    
    console.log('[GAME] Level selection initialized');
}

function updateLevelPreview(level) {
    const previewWords = document.getElementById('preview-words');
    const words = LEVEL_WORDS[level] || LEVEL_WORDS[1];
    previewWords.textContent = words.slice(0, 3).join(', ') + '...';
}

function updateLevelDisplays() {
    // Update pause screen level display
    const pauseLevel = document.getElementById('pause-level');
    const pauseLevelName = document.getElementById('pause-level-name');
    if (pauseLevel) pauseLevel.textContent = currentLevel;
    if (pauseLevelName) pauseLevelName.textContent = LEVEL_NAMES[currentLevel];
    
    // Update game over screen level display
    const gameOverLevel = document.getElementById('game-over-level');
    const gameOverLevelName = document.getElementById('game-over-level-name');
    if (gameOverLevel) gameOverLevel.textContent = currentLevel;
    if (gameOverLevelName) gameOverLevelName.textContent = LEVEL_NAMES[currentLevel];
}

function startGame() {
    console.log('[GAME] Starting game at level', currentLevel);
    startScreen.classList.add('hidden');
    gameState.isRunning = true;
    gameState.score = 0;
    scoreDisplay.textContent = '0';
    
    // Update level displays
    updateLevelDisplays();
    
    // Pre-warm speech SDK for faster first recognition (never block game start)
    try {
        prewarmSpeechSDK();
    } catch (e) {
        console.warn('[GAME] Speech prewarm failed (continuing):', e);
    }
    
    // Reset debug overlay
    if (debugStatus) debugStatus.textContent = 'Idle';
    if (debugHeard) debugHeard.textContent = '--';
    if (debugScore) debugScore.textContent = '--';
    if (debugExpected) debugExpected.textContent = '--';
    if (debugError) debugError.textContent = 'None';
    
    // Start wall spawning
    spawnWallLoop();
    
    // Start game loop
    clock.start();
    animate();
}

function restartGame() {
    console.log('[GAME] Restarting game at level', currentLevel);
    
    // Clear any existing spawn timeout
    if (wallSpawnTimeout) {
        clearTimeout(wallSpawnTimeout);
        wallSpawnTimeout = null;
    }
    
    // Reset game state
    gameState.isPaused = false;
    gameState.score = 0;
    gameState.lives = gameState.maxLives;
    gameState.currentShape = SHAPES.CUBE;
    gameState.isInvulnerable = false;
    gameState.isBouncing = false;
    gameState.currentTargetWord = null;
    gameState.currentTargetShape = null;
    gameState.isListening = false;
    gameState.activeWall = null;
    
    // Stop any ongoing recognition
    stopCurrentRecognition();
    
    // Reset voice UI
    targetWordDisplay.textContent = '--';
    accuracyDisplay.textContent = '';
    
    // Reset debug overlay
    if (debugStatus) debugStatus.textContent = 'Idle';
    if (debugHeard) debugHeard.textContent = '--';
    if (debugScore) debugScore.textContent = '--';
    if (debugExpected) debugExpected.textContent = '--';
    if (debugError) debugError.textContent = 'None';
    
    // Reset hearts display
    const hearts = document.querySelectorAll('#hearts-display .heart');
    hearts.forEach(heart => heart.classList.remove('lost', 'shake'));
    
    // Clear all walls
    [...gameState.walls].forEach(wall => removeWall(wall));
    
    // Reset player
    updatePlayerMesh(SHAPES.CUBE);
    player.position.set(0, 0.5, 0);
    
    // Update UI
    scoreDisplay.textContent = '0';
    currentShapeDisplay.textContent = SHAPES.CUBE;
    gameOverScreen.classList.remove('visible');
    
    // Update level displays
    updateLevelDisplays();
    
    // Restart game
    gameState.isRunning = true;
    clock.start();
    spawnWallLoop();
    animate();
}

function gameOver() {
    console.log('[GAME] Game Over! Level:', currentLevel, 'Score:', gameState.score);
    gameState.isRunning = false;
    gameState.isPaused = true;
    
    // Clear wall spawn timeout
    if (wallSpawnTimeout) {
        clearTimeout(wallSpawnTimeout);
        wallSpawnTimeout = null;
    }
    
    // Stop any ongoing recognition
    stopCurrentRecognition();
    
    // Update game over display
    finalScoreDisplay.textContent = gameState.score;
    updateLevelDisplays();
    gameOverScreen.classList.add('visible');
}

function pauseGame() {
    if (!gameState.isRunning || gameState.isPaused) return;
    
    gameState.isPaused = true;
    clock.stop();
    
    // Stop any ongoing recognition
    stopCurrentRecognition();
    
    pauseScreen.classList.add('visible');
}

function resumeGame() {
    if (!gameState.isRunning || !gameState.isPaused) return;
    
    gameState.isPaused = false;
    clock.start();
    
    pauseScreen.classList.remove('visible');
    
    // Resume animation loop
    animate();
}

function quitToMenu() {
    console.log('[GAME] Quitting to menu...');
    
    // Stop game
    gameState.isRunning = false;
    gameState.isPaused = false;
    gameState.activeWall = null;
    gameState.currentTargetWord = null;
    gameState.currentTargetShape = null;
    
    // Stop any ongoing recognition
    stopCurrentRecognition();
    
    // Clear walls
    [...gameState.walls].forEach(wall => removeWall(wall));
    
    // Clear timeout
    if (wallSpawnTimeout) {
        clearTimeout(wallSpawnTimeout);
        wallSpawnTimeout = null;
    }
    
    // Reset UI
    pauseScreen.classList.remove('visible');
    gameOverScreen.classList.remove('visible');
    startScreen.classList.remove('hidden');
    
    // Update level selection to match current level
    const levelButtons = document.querySelectorAll('.level-btn');
    levelButtons.forEach(btn => {
        btn.classList.remove('selected');
        if (parseInt(btn.dataset.level) === currentLevel) {
            btn.classList.add('selected');
        }
    });
    updateLevelPreview(currentLevel);
    
    // Reset debug overlay
    if (debugStatus) debugStatus.textContent = 'Idle';
    if (debugHeard) debugHeard.textContent = '--';
    if (debugScore) debugScore.textContent = '--';
    if (debugExpected) debugExpected.textContent = '--';
    if (debugError) debugError.textContent = 'None';
    if (targetWordDisplay) targetWordDisplay.textContent = '--';
    
    // Reset player
    updatePlayerMesh(SHAPES.CUBE);
    player.position.set(0, 0.5, 0);
}

// ==================== ANIMATION LOOP ====================
function animate() {
    if (!gameState.isRunning || gameState.isPaused) return;
    
    requestAnimationFrame(animate);
    
    const delta = clock.getDelta();
    
    // Animate floor (moving texture for infinite effect)
    if (floorTexture) {
        floorTexture.offset.y -= CONFIG.floorSpeed * delta * 0.1;
    }
    
    // Move walls towards player
    for (const wall of [...gameState.walls]) {
        wall.position.z += CONFIG.wallSpeed * delta;
        
        // Remove walls that have passed
        if (wall.position.z > 20) {
            console.log('[ANIMATE] Wall passed player, removing:', wall.userData.targetWord);
            removeWall(wall);
        }
    }
    
    // Smooth player scale animation
    if (player.scale.x < 1) {
        player.scale.x = Math.min(1, player.scale.x + delta * 3);
        player.scale.y = Math.min(1, player.scale.y + delta * 3);
        player.scale.z = Math.min(1, player.scale.z + delta * 3);
    }
    
    // Rotate player slightly
    if (playerMesh) {
        playerMesh.rotation.y += delta * 0.5;
    }
    
    // Check collisions
    checkCollisions();
    
    // Update wall labels
    updateWallLabels();
    
    // Render
    renderer.render(scene, camera);
}

// ==================== EVENT HANDLERS ====================
function onKeyDown(event) {
    // Space key for pause/resume
    if (event.key === ' ' || event.code === 'Space') {
        event.preventDefault();
        if (gameState.isRunning) {
            if (gameState.isPaused) {
                resumeGame();
            } else {
                pauseGame();
            }
        }
        return;
    }
    
    // Shape transformation keys (only when not paused)
    if (!gameState.isRunning || gameState.isPaused) return;
    
    switch (event.key) {
        case '1':
            if (gameState.currentShape !== SHAPES.CUBE) {
                updatePlayerMesh(SHAPES.CUBE);
            }
            break;
        case '2':
            if (gameState.currentShape !== SHAPES.SPHERE) {
                updatePlayerMesh(SHAPES.SPHERE);
            }
            break;
        case '3':
            if (gameState.currentShape !== SHAPES.CONE) {
                updatePlayerMesh(SHAPES.CONE);
            }
            break;
    }
}

// ==================== START ====================
// Wait for DOM to be ready before initializing
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
