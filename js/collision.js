// ==================== COLLISION MODULE ====================

function checkCollisions() {
    // Skip collision check if invulnerable or bouncing
    if (gameState.isInvulnerable || gameState.isBouncing) return;
    
    for (const wall of gameState.walls) {
        const distance = wall.position.z - player.position.z;
        
        // Check if wall is at player position
        if (distance > -CONFIG.collisionDistance && distance < CONFIG.collisionDistance) {
            if (!wall.userData.passed) {
                console.log('[COLLISION] Wall reached! Word:', wall.userData.targetWord);
                console.log('[COLLISION] Required shape:', wall.userData.requiredShape, '| Player shape:', gameState.currentShape);
                
                // Check if shapes match
                if (gameState.currentShape === wall.userData.requiredShape) {
                    wall.userData.passed = true;
                    
                    console.log('[COLLISION] SUCCESS! Shapes match!');
                    
                    // Success! Increase score
                    gameState.score += 100;
                    scoreDisplay.textContent = gameState.score;
                    
                    // Visual feedback
                    flashSuccess();
                } else {
                    console.log('[COLLISION] FAIL! Shape mismatch - bouncing back');
                    // Wrong shape - bounce back and lose a life
                    bounceBack(wall);
                    return;
                }
            }
        }
    }
}

function bounceBack(wall) {
    console.log('[BOUNCE] Starting bounce back for wall:', wall.userData.targetWord);
    gameState.isBouncing = true;
    gameState.lives--;
    console.log('[BOUNCE] Lives remaining:', gameState.lives);
    
    // Update hearts display
    updateHeartsDisplay();
    
    // Visual feedback - red flash
    flashDamage();
    
    // Screen shake effect
    shakeCamera();
    
    // Check if game over
    if (gameState.lives <= 0) {
        setTimeout(() => {
            gameOver();
        }, 500);
        return;
    }
    
    // Bounce the wall back to give player another chance
    const bounceDistance = 15; // Push wall back
    const bounceDuration = 300; // ms
    const startZ = wall.position.z;
    const targetZ = wall.position.z - bounceDistance;
    const startTime = Date.now();
    
    function animateBounce() {
        const elapsed = Date.now() - startTime;
        const progress = Math.min(elapsed / bounceDuration, 1);
        
        // Ease out bounce
        const easeOut = 1 - Math.pow(1 - progress, 3);
        wall.position.z = startZ + (targetZ - startZ) * easeOut;
        
        if (progress < 1) {
            requestAnimationFrame(animateBounce);
        } else {
            // Bounce complete - brief invulnerability
            gameState.isBouncing = false;
            gameState.isInvulnerable = true;
            
            // Flash player to show invulnerability
            flashPlayer();
            
            // Remove invulnerability after 1 second
            setTimeout(() => {
                gameState.isInvulnerable = false;
            }, 1000);
        }
    }
    
    animateBounce();
}

function updateHeartsDisplay() {
    const hearts = document.querySelectorAll('#hearts-display .heart');
    hearts.forEach((heart, index) => {
        if (index >= gameState.lives) {
            heart.classList.add('lost');
        } else {
            heart.classList.remove('lost');
            // Shake remaining hearts
            heart.classList.add('shake');
            setTimeout(() => heart.classList.remove('shake'), 500);
        }
    });
}
