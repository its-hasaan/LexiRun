// ==================== VISUAL EFFECTS MODULE ====================

function flashSuccess() {
    // Quick green flash effect
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 255, 136, 0.2);
        pointer-events: none;
        z-index: 1000;
        animation: flashFade 0.3s ease-out forwards;
    `;
    document.body.appendChild(flash);
    
    setTimeout(() => {
        flash.remove();
    }, 300);
}

function flashDamage() {
    const flash = document.createElement('div');
    flash.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(255, 0, 0, 0.4);
        pointer-events: none;
        z-index: 1000;
        animation: flashFade 0.5s ease-out forwards;
    `;
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 500);
}

function shakeCamera() {
    const intensity = 0.5;
    const duration = 300;
    const startTime = Date.now();
    const originalPosition = camera.position.clone();
    
    function shake() {
        const elapsed = Date.now() - startTime;
        if (elapsed < duration) {
            const decay = 1 - (elapsed / duration);
            camera.position.x = originalPosition.x + (Math.random() - 0.5) * intensity * decay;
            camera.position.y = originalPosition.y + (Math.random() - 0.5) * intensity * decay;
            requestAnimationFrame(shake);
        } else {
            camera.position.copy(originalPosition);
        }
    }
    shake();
}

function showVoiceSuccess(score) {
    // Create floating score indicator
    const indicator = document.createElement('div');
    indicator.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 48px;
        font-weight: bold;
        color: #00ff88;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        z-index: 1001;
        animation: floatUp 1s ease-out forwards;
        pointer-events: none;
    `;
    indicator.textContent = `✓ ${Math.round(score)}%`;
    document.body.appendChild(indicator);

    setTimeout(() => {
        indicator.remove();
    }, 1000);
}

function showVoiceFailed(score) {
    // Create floating fail indicator
    const indicator = document.createElement('div');
    indicator.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 48px;
        font-weight: bold;
        color: #ff4444;
        text-shadow: 2px 2px 4px rgba(0,0,0,0.5);
        z-index: 1001;
        animation: shake 0.5s ease-out forwards;
        pointer-events: none;
    `;
    indicator.textContent = `✗ ${Math.round(score)}%`;
    document.body.appendChild(indicator);

    setTimeout(() => {
        indicator.remove();
    }, 1000);
}
