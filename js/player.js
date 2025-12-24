// ==================== PLAYER MODULE ====================

function createPlayer() {
    player = new THREE.Group();
    player.position.set(0, 0.5, 0);
    scene.add(player);

    // Create initial cube mesh
    updatePlayerMesh(SHAPES.CUBE);
}

function updatePlayerMesh(shape) {
    // Remove old mesh
    if (playerMesh) {
        player.remove(playerMesh);
        playerMesh.geometry.dispose();
        playerMesh.material.dispose();
    }

    let geometry;
    const material = new THREE.MeshStandardMaterial({
        color: 0x00ff88,
        emissive: 0x00ff88,
        emissiveIntensity: 0.2,
        roughness: 0.3,
        metalness: 0.5
    });

    switch (shape) {
        case SHAPES.CUBE:
            geometry = new THREE.BoxGeometry(
                CONFIG.playerSize,
                CONFIG.playerSize,
                CONFIG.playerSize
            );
            break;
        case SHAPES.SPHERE:
            geometry = new THREE.SphereGeometry(CONFIG.playerSize / 2, 32, 32);
            break;
        case SHAPES.CONE:
            geometry = new THREE.ConeGeometry(CONFIG.playerSize / 2, CONFIG.playerSize, 32);
            break;
    }

    playerMesh = new THREE.Mesh(geometry, material);
    playerMesh.castShadow = true;
    player.add(playerMesh);

    gameState.currentShape = shape;
    currentShapeDisplay.textContent = shape;

    // Add transformation animation
    player.scale.set(0.5, 0.5, 0.5);
}

function flashPlayer() {
    let flashes = 0;
    const maxFlashes = 6;
    const flashInterval = setInterval(() => {
        if (playerMesh) {
            playerMesh.visible = !playerMesh.visible;
        }
        flashes++;
        if (flashes >= maxFlashes) {
            clearInterval(flashInterval);
            if (playerMesh) playerMesh.visible = true;
        }
    }, 150);
}
