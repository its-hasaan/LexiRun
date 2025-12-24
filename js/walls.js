// ==================== WALL MODULE ====================

function createWall() {
    const shapeTypes = [SHAPES.CUBE, SHAPES.SPHERE, SHAPES.CONE];
    const requiredShape = shapeTypes[Math.floor(Math.random() * shapeTypes.length)];
    const words = getTargetWords();
    const targetWord = words[Math.floor(Math.random() * words.length)];

    console.log('[WALL] Creating new wall with word:', targetWord, 'shape:', requiredShape, 'level:', currentLevel);

    // Create wall group
    const wallGroup = new THREE.Group();
    wallGroup.position.z = -CONFIG.wallDistance;

    // Wall material
    const wallMaterial = new THREE.MeshStandardMaterial({
        color: 0x4a4a6a,
        roughness: 0.5,
        metalness: 0.3,
        side: THREE.DoubleSide
    });

    // Create wall with cutout based on shape
    const wallWidth = 12;
    const wallHeight = 8;
    const wallThickness = 0.5;
    const cutoutSize = 2.5;

    // Create the wall using multiple boxes to form the cutout
    // Top part
    const topGeom = new THREE.BoxGeometry(wallWidth, (wallHeight - cutoutSize) / 2, wallThickness);
    const topMesh = new THREE.Mesh(topGeom, wallMaterial);
    topMesh.position.y = (wallHeight + cutoutSize) / 4;
    wallGroup.add(topMesh);

    // Bottom part
    const bottomGeom = new THREE.BoxGeometry(wallWidth, (wallHeight - cutoutSize) / 2, wallThickness);
    const bottomMesh = new THREE.Mesh(bottomGeom, wallMaterial);
    bottomMesh.position.y = -(wallHeight + cutoutSize) / 4;
    wallGroup.add(bottomMesh);

    // Left part
    const sideWidth = (wallWidth - cutoutSize) / 2;
    const leftGeom = new THREE.BoxGeometry(sideWidth, cutoutSize, wallThickness);
    const leftMesh = new THREE.Mesh(leftGeom, wallMaterial);
    leftMesh.position.x = -(wallWidth - sideWidth) / 2;
    wallGroup.add(leftMesh);

    // Right part
    const rightGeom = new THREE.BoxGeometry(sideWidth, cutoutSize, wallThickness);
    const rightMesh = new THREE.Mesh(rightGeom, wallMaterial);
    rightMesh.position.x = (wallWidth - sideWidth) / 2;
    wallGroup.add(rightMesh);

    // Add shape outline in the cutout
    const outlineMaterial = new THREE.MeshBasicMaterial({
        color: 0x00ff88,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide
    });

    let outlineGeom;
    switch (requiredShape) {
        case SHAPES.CUBE:
            outlineGeom = new THREE.BoxGeometry(cutoutSize * 0.8, cutoutSize * 0.8, 0.1);
            break;
        case SHAPES.SPHERE:
            outlineGeom = new THREE.RingGeometry(cutoutSize * 0.3, cutoutSize * 0.4, 32);
            break;
        case SHAPES.CONE:
            // Triangle outline using shape
            const triangleShape = new THREE.Shape();
            triangleShape.moveTo(0, cutoutSize * 0.4);
            triangleShape.lineTo(-cutoutSize * 0.35, -cutoutSize * 0.3);
            triangleShape.lineTo(cutoutSize * 0.35, -cutoutSize * 0.3);
            triangleShape.lineTo(0, cutoutSize * 0.4);
            outlineGeom = new THREE.ShapeGeometry(triangleShape);
            break;
    }

    const outlineMesh = new THREE.Mesh(outlineGeom, outlineMaterial);
    outlineMesh.position.z = wallThickness / 2 + 0.1;
    wallGroup.add(outlineMesh);

    // Store wall data
    wallGroup.userData = {
        requiredShape: requiredShape,
        targetWord: targetWord,
        passed: false,
        voiceRecognitionTriggered: false
    };

    // Add wall to scene and state
    scene.add(wallGroup);
    gameState.walls.push(wallGroup);

    // Create HTML label
    createWallLabel(wallGroup, requiredShape, targetWord);

    // Trigger voice recognition ONLY if this is the first wall and no active wall exists (immediate, <100ms)
    if (gameState.isRunning && !gameState.isPaused && !gameState.activeWall && !wallGroup.userData.voiceRecognitionTriggered) {
        wallGroup.userData.voiceRecognitionTriggered = true;
        gameState.activeWall = wallGroup;
        gameState.currentTargetWord = targetWord;
        gameState.currentTargetShape = requiredShape;
        
        // Update the target word display immediately
        if (targetWordDisplay) {
            targetWordDisplay.textContent = targetWord;
        }
        if (debugExpected) {
            debugExpected.textContent = targetWord;
        }
        
        console.log('[VOICE] Activating voice recognition for wall with word:', targetWord);
        startPronunciationAssessment(targetWord, requiredShape);
    } else {
        console.log('[VOICE] Skipping voice trigger - activeWall:', !!gameState.activeWall, 'triggered:', wallGroup.userData.voiceRecognitionTriggered);
    }

    return wallGroup;
}

function getShapeColor(shape) {
    switch (shape) {
        case SHAPES.CUBE: return 0xff6b6b;
        case SHAPES.SPHERE: return 0x4ecdc4;
        case SHAPES.CONE: return 0xffe66d;
        default: return 0xffffff;
    }
}

function createWallLabel(wall, shape, word) {
    const label = document.createElement('div');
    label.className = 'wall-label';
    label.innerHTML = `
        <span class="word">${word}</span>
    `;
    wallLabelsContainer.appendChild(label);
    gameState.wallLabels.set(wall, label);
}

function updateWallLabels() {
    gameState.walls.forEach(wall => {
        const label = gameState.wallLabels.get(wall);
        if (label) {
            // Project 3D position to 2D screen
            const vector = new THREE.Vector3(0, 4, 0);
            vector.setFromMatrixPosition(wall.matrixWorld);
            vector.y += 4;
            vector.project(camera);

            // Convert to screen coordinates
            const x = (vector.x * 0.5 + 0.5) * window.innerWidth;
            const y = (-vector.y * 0.5 + 0.5) * window.innerHeight;

            // Check if in front of camera
            if (vector.z < 1) {
                label.style.left = x + 'px';
                label.style.top = y + 'px';
                label.style.display = 'block';
                
                // Scale based on distance
                const scale = Math.max(0.5, Math.min(1.5, 50 / Math.abs(wall.position.z)));
                label.style.transform = `translate(-50%, -50%) scale(${scale})`;
            } else {
                label.style.display = 'none';
            }
        }
    });
}

function removeWall(wall) {
    console.log('[WALL] Removing wall with word:', wall.userData.targetWord);
    
    // Remove label
    const label = gameState.wallLabels.get(wall);
    if (label) {
        label.remove();
        gameState.wallLabels.delete(wall);
    }

    // If this was the active wall, clear it and activate next wall
    if (gameState.activeWall === wall) {
        console.log('[WALL] Active wall removed, checking for next wall...');
        gameState.activeWall = null;
        
        // Find the next wall from the remaining walls (excluding the one being removed)
        const remainingWalls = gameState.walls.filter(w => w !== wall);
        console.log('[WALL] Remaining walls:', remainingWalls.length);
        
        if (remainingWalls.length > 0) {
            // Find the closest wall (smallest z value, furthest from player)
            const nextWall = remainingWalls.reduce((closest, w) => {
                return (!closest || w.position.z < closest.position.z) ? w : closest;
            }, null);
            
            if (nextWall) {
                // Always activate the next wall and start listening immediately
                nextWall.userData.voiceRecognitionTriggered = true;
                gameState.activeWall = nextWall;
                
                const nextTargetWord = nextWall.userData.targetWord;
                const nextRequiredShape = nextWall.userData.requiredShape;
                
                gameState.currentTargetWord = nextTargetWord;
                gameState.currentTargetShape = nextRequiredShape;
                
                // Update the target word display immediately
                if (targetWordDisplay) {
                    targetWordDisplay.textContent = nextTargetWord;
                }
                if (debugExpected) {
                    debugExpected.textContent = nextTargetWord;
                }
                
                console.log('[VOICE] Activating next wall with word:', nextTargetWord);
                // Always start recognition for the next wall (speech.js handles interruption)
                if (gameState.isRunning && !gameState.isPaused) {
                    startPronunciationAssessment(nextTargetWord, nextRequiredShape);
                }
            }
        } else {
            gameState.currentTargetWord = null;
            gameState.currentTargetShape = null;
            // Only clear the display when there truly is no next wall.
            if (targetWordDisplay) {
                targetWordDisplay.textContent = '--';
            }
            console.log('[WALL] No more walls to activate');
        }
    }

    // Remove from scene
    scene.remove(wall);

    // Dispose geometries and materials
    wall.traverse(child => {
        if (child.geometry) child.geometry.dispose();
        if (child.material) child.material.dispose();
    });

    // Remove from state
    const index = gameState.walls.indexOf(wall);
    if (index > -1) {
        gameState.walls.splice(index, 1);
    }
}

function spawnWallLoop() {
    if (!gameState.isRunning) {
        console.log('[SPAWN] Game not running, stopping spawn loop');
        return;
    }
    
    // Only spawn a new wall if there's no active wall or less than 2 walls exist
    if (gameState.walls.length < 2) {
        console.log('[SPAWN] Creating new wall. Current walls:', gameState.walls.length);
        createWall();
    } else {
        console.log('[SPAWN] Skipping spawn - already have', gameState.walls.length, 'walls');
    }
    
    wallSpawnTimeout = setTimeout(spawnWallLoop, CONFIG.wallSpawnInterval);
}
