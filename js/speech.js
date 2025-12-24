// ==================== AZURE SPEECH SDK MODULE ====================

// Cached audio config to avoid re-requesting microphone permissions each time
let cachedAudioConfig = null;
let cachedSpeechConfig = null;

// Audio visualizer variables
let audioContext = null;
let analyser = null;
let microphone = null;
let visualizerAnimationId = null;
let visualizerCanvas = null;
let visualizerCtx = null;

function fillRoundedRect(ctx, x, y, width, height, radius) {
    if (!ctx) return;

    const r = Math.max(0, Math.min(radius || 0, Math.min(width, height) / 2));

    // Prefer native roundRect when available.
    if (typeof ctx.roundRect === 'function') {
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, r);
        ctx.fill();
        return;
    }

    // Fallback for browsers without roundRect.
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + width - r, y);
    ctx.arcTo(x + width, y, x + width, y + r, r);
    ctx.lineTo(x + width, y + height - r);
    ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
    ctx.lineTo(x + r, y + height);
    ctx.arcTo(x, y + height, x, y + height - r, r);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.closePath();
    ctx.fill();
}

function initializeSpeechSDK() {
    if (typeof SpeechSDK === 'undefined') {
        console.error('Azure Speech SDK not loaded!');
        return false;
    }
    return true;
}

// Initialize audio visualizer
function initAudioVisualizer() {
    visualizerCanvas = document.getElementById('visualizer-canvas');
    if (visualizerCanvas) {
        visualizerCtx = visualizerCanvas.getContext('2d');
        // Draw idle state
        drawIdleVisualizer();
    }
}

// Start the audio visualizer with microphone input
async function startAudioVisualizer() {
    try {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (audioContext.state === 'suspended') {
            await audioContext.resume();
        }

        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        microphone = audioContext.createMediaStreamSource(stream);
        analyser = audioContext.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.8;
        
        microphone.connect(analyser);
        
        drawVisualizer();
        console.log('[VISUALIZER] Audio visualizer started');
    } catch (e) {
        console.warn('[VISUALIZER] Could not start audio visualizer:', e);
        drawIdleVisualizer();
    }
}

// Stop the audio visualizer
function stopAudioVisualizer() {
    if (visualizerAnimationId) {
        cancelAnimationFrame(visualizerAnimationId);
        visualizerAnimationId = null;
    }
    
    if (microphone) {
        microphone.disconnect();
        microphone = null;
    }
    
    // Draw idle state
    drawIdleVisualizer();
}

// Draw the visualizer bars based on audio data
function drawVisualizer() {
    if (!analyser || !visualizerCtx || !visualizerCanvas) {
        drawIdleVisualizer();
        return;
    }

    visualizerAnimationId = requestAnimationFrame(drawVisualizer);

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    analyser.getByteFrequencyData(dataArray);

    const width = visualizerCanvas.width;
    const height = visualizerCanvas.height;
    
    visualizerCtx.clearRect(0, 0, width, height);

    const barCount = 20;
    const barWidth = (width / barCount) - 2;
    const gap = 2;

    for (let i = 0; i < barCount; i++) {
        // Sample from different parts of the frequency spectrum
        const index = Math.floor(i * bufferLength / barCount);
        const value = dataArray[index];
        const barHeight = Math.max(4, (value / 255) * height * 0.9);

        const x = i * (barWidth + gap);
        const y = (height - barHeight) / 2;

        // Color gradient from green to cyan based on height
        const hue = 140 + (value / 255) * 40;
        visualizerCtx.fillStyle = `hsl(${hue}, 100%, 60%)`;
        
        // Draw bar (rounded when supported)
        fillRoundedRect(visualizerCtx, x, y, barWidth, barHeight, 2);
    }
}

// Draw idle/static visualizer when not listening
function drawIdleVisualizer() {
    if (!visualizerCtx || !visualizerCanvas) return;

    const width = visualizerCanvas.width;
    const height = visualizerCanvas.height;
    
    visualizerCtx.clearRect(0, 0, width, height);

    const barCount = 20;
    const barWidth = (width / barCount) - 2;
    const gap = 2;
    const idleHeight = 4;

    for (let i = 0; i < barCount; i++) {
        const x = i * (barWidth + gap);
        const y = (height - idleHeight) / 2;

        visualizerCtx.fillStyle = '#00ff88';
        visualizerCtx.globalAlpha = 0.5;
        fillRoundedRect(visualizerCtx, x, y, barWidth, idleHeight, 2);
    }
    visualizerCtx.globalAlpha = 1;
}

// Pre-warm audio config (call this once when game starts)
function prewarmSpeechSDK() {
    if (!initializeSpeechSDK()) return;
    
    // Initialize audio visualizer
    initAudioVisualizer();
    
    try {
        // Cache speech config
        if (!cachedSpeechConfig) {
            cachedSpeechConfig = SpeechSDK.SpeechConfig.fromSubscription(
                AZURE_CONFIG.subscriptionKey,
                AZURE_CONFIG.region
            );
            cachedSpeechConfig.speechRecognitionLanguage = AZURE_CONFIG.language;
            console.log('[SPEECH] Speech config pre-warmed');
        }
        
        // Cache audio config (requests mic permission once)
        if (!cachedAudioConfig) {
            cachedAudioConfig = SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();
            console.log('[SPEECH] Audio config pre-warmed (mic access granted)');
        }
    } catch (e) {
        console.warn('[SPEECH] Prewarm failed:', e);
    }
}

async function startPronunciationAssessment(targetWord, requiredShape) {
    if (!initializeSpeechSDK()) {
        console.error('Speech SDK not available');
        updateDebugOverlay('ERROR', '--', '--', targetWord, 'Speech SDK not loaded');
        return;
    }

    // If something is still listening (previous wall/word), interrupt it immediately.
    if (gameState.isListening || gameState.speechRecognizer) {
        stopCurrentRecognition();
    }

    // Bump sequence so any late callbacks from older recognizers are ignored.
    gameState.recognitionSeq = (gameState.recognitionSeq || 0) + 1;
    const recognitionSeq = gameState.recognitionSeq;

    // Update game state
    gameState.currentTargetWord = targetWord;
    gameState.currentTargetShape = requiredShape;
    gameState.isListening = true;

    // Update UI
    targetWordDisplay.textContent = targetWord;
    accuracyDisplay.textContent = '';
    accuracyDisplay.className = 'accuracy-score';
    
    // Start audio visualizer
    startAudioVisualizer();
    
    // Update debug overlay
    updateDebugOverlay('Listening...', '--', '--', targetWord, 'None');
    debugStatus.className = 'debug-value listening';

    console.log('=== STARTING PRONUNCIATION ASSESSMENT ===');
    console.log('Target Word:', targetWord);
    console.log('Required Shape:', requiredShape);
    console.log('Azure Config:', {
        region: AZURE_CONFIG.region,
        language: AZURE_CONFIG.language,
        threshold: AZURE_CONFIG.accuracyThreshold,
        keyConfigured: AZURE_CONFIG.subscriptionKey !== 'YOUR_AZURE_SPEECH_KEY_HERE'
    });

    try {
        // Use cached configs for faster startup (fall back to creating new ones)
        const speechConfig = cachedSpeechConfig || SpeechSDK.SpeechConfig.fromSubscription(
            AZURE_CONFIG.subscriptionKey,
            AZURE_CONFIG.region
        );
        if (!cachedSpeechConfig) {
            speechConfig.speechRecognitionLanguage = AZURE_CONFIG.language;
        }

        // Use cached audio config (mic already warmed)
        const audioConfig = cachedAudioConfig || SpeechSDK.AudioConfig.fromDefaultMicrophoneInput();

        console.log('Speech/Audio Config ready (cached:', !!cachedSpeechConfig, '/', !!cachedAudioConfig, ')');

        // Create pronunciation assessment config
        const pronunciationConfig = new SpeechSDK.PronunciationAssessmentConfig(
            targetWord,
            SpeechSDK.PronunciationAssessmentGradingSystem.HundredMark,
            SpeechSDK.PronunciationAssessmentGranularity.Word,
            true // Enable miscue
        );

        // Create speech recognizer
        const recognizer = new SpeechSDK.SpeechRecognizer(speechConfig, audioConfig);
        
        // Apply pronunciation assessment config
        pronunciationConfig.applyTo(recognizer);
        console.log('[SPEECH] Recognizer ready, starting recognition for:', targetWord);

        gameState.speechRecognizer = recognizer;

        // Perform recognition
        recognizer.recognizeOnceAsync(
            (result) => {
                // Ignore stale callback if a newer recognition started.
                if (recognitionSeq !== gameState.recognitionSeq) {
                    cleanupRecognizer(recognizer);
                    return;
                }
                console.log('=== RECOGNITION COMPLETE ===');
                console.log('Full Result Object:', result);
                handleRecognitionResult(result, requiredShape);
                cleanupRecognizer(recognizer);
            },
            (error) => {
                // Ignore stale callback if a newer recognition started.
                if (recognitionSeq !== gameState.recognitionSeq) {
                    cleanupRecognizer(recognizer);
                    return;
                }
                console.error('=== RECOGNITION ERROR ===');
                console.error('Error Object:', error);
                console.error('Error String:', error.toString());
                handleRecognitionError(error);
                cleanupRecognizer(recognizer);
            }
        );

    } catch (error) {
        console.error('=== SPEECH RECOGNITION SETUP ERROR ===');
        console.error('Error:', error);
        console.error('Error message:', error.message);
        console.error('Error stack:', error.stack);
        handleRecognitionError(error);
    }
}

function handleRecognitionResult(result, requiredShape) {
    gameState.isListening = false;
    stopAudioVisualizer();
    debugStatus.className = 'debug-value';

    console.log('=== PROCESSING RESULT ===');
    console.log('Result Reason:', result.reason);
    console.log('Result Reason Name:', SpeechSDK.ResultReason[result.reason]);
    console.log('Recognized Text:', result.text);
    console.log('Result Properties:', result.properties);

    if (result.reason === SpeechSDK.ResultReason.RecognizedSpeech) {
        console.log('✓ Speech recognized successfully');
        
        // Get pronunciation assessment result
        const pronunciationResult = SpeechSDK.PronunciationAssessmentResult.fromResult(result);
        console.log('=== PRONUNCIATION ASSESSMENT RESULT ===');
        console.log('Full Pronunciation Result:', pronunciationResult);
        console.log('Accuracy Score:', pronunciationResult.accuracyScore);
        console.log('Pronunciation Score:', pronunciationResult.pronunciationScore);
        console.log('Completeness Score:', pronunciationResult.completenessScore);
        console.log('Fluency Score:', pronunciationResult.fluencyScore);
        
        const accuracyScore = pronunciationResult.accuracyScore;
        const recognizedText = result.text;
        const expectedWord = gameState.currentTargetWord;
        
        console.log('Recognized Text:', recognizedText);
        console.log('Expected Word:', expectedWord);
        console.log('Accuracy Score:', accuracyScore);
        console.log('Threshold:', AZURE_CONFIG.accuracyThreshold);
        
        // Check if the spoken word CONTAINS the expected word (case-insensitive, trimmed)
        // This allows "rain rain rain" to match "rain"
        const spokenWord = recognizedText.trim().toLowerCase().replace(/[.,!?]/g, '');
        const targetWord = expectedWord.toLowerCase();
        const wordsMatch = spokenWord.includes(targetWord);
        
        console.log('Spoken word (cleaned):', spokenWord);
        console.log('Target word (cleaned):', targetWord);
        console.log('Words match (contains)?', wordsMatch);
        
        if (!wordsMatch) {
            console.warn('⚠️ WORD MISMATCH!');
        }
        
        console.log('Pass?', accuracyScore >= AZURE_CONFIG.accuracyThreshold);

        // Update debug overlay with mismatch warning if applicable
        const errorMessage = !wordsMatch ? `Wrong word! Said "${spokenWord}" not "${targetWord}"` : 'None';
        updateDebugOverlay(
            'Recognized',
            recognizedText,
            accuracyScore + '%',
            expectedWord,
            errorMessage
        );

        // Update UI with score
        accuracyDisplay.textContent = `Accuracy: ${Math.round(accuracyScore)}%`;

        if (accuracyScore >= AZURE_CONFIG.accuracyThreshold) {
            console.log('✓✓✓ PASS - Transforming to:', requiredShape);
            
            // Success! Transform player to correct shape
            accuracyDisplay.className = 'accuracy-score';
            debugScore.className = 'debug-value success';
            
            // Transform to the required shape
            if (gameState.currentShape !== requiredShape) {
                console.log('Updating player mesh from', gameState.currentShape, 'to', requiredShape);
                updatePlayerMesh(requiredShape);
                console.log('Player mesh updated successfully');
            } else {
                console.log('Player already in correct shape:', requiredShape);
            }
            
            // Show success feedback
            showVoiceSuccess(accuracyScore);
        } else {
            console.log('✗✗✗ FAIL - Score too low');
            
            // Failed - score too low
            accuracyDisplay.className = 'accuracy-score low';
            debugScore.className = 'debug-value error';
            
            showVoiceFailed(accuracyScore);
        }
    } else if (result.reason === SpeechSDK.ResultReason.NoMatch) {
        console.log('✗ No speech recognized');
        console.log('NoMatch Details:', result.properties);
        
        accuracyDisplay.textContent = 'No speech detected';
        accuracyDisplay.className = 'accuracy-score low';
        
        updateDebugOverlay(
            'No Match',
            'Nothing detected',
            '--',
            gameState.currentTargetWord,
            'No speech recognized'
        );
    } else {
        console.log('Recognition cancelled or other reason:', SpeechSDK.ResultReason[result.reason]);
        
        updateDebugOverlay(
            'Cancelled',
            '--',
            '--',
            gameState.currentTargetWord,
            'Recognition cancelled: ' + SpeechSDK.ResultReason[result.reason]
        );
    }

    }

function handleRecognitionError(error) {
    gameState.isListening = false;
    stopAudioVisualizer();
    debugStatus.className = 'debug-value';
    
    const errorMsg = error.toString ? error.toString() : JSON.stringify(error);
    console.error('=== ERROR DETAILS ===');
    console.error('Error:', errorMsg);
    
    // Check for common errors
    let userFriendlyError = errorMsg;
    if (errorMsg.includes('401')) {
        userFriendlyError = '401 Unauthorized - Check API Key';
    } else if (errorMsg.includes('403')) {
        userFriendlyError = '403 Forbidden - Check Region/Key';
    } else if (errorMsg.includes('NotAllowed') || errorMsg.includes('permission')) {
        userFriendlyError = 'Microphone permission denied';
    } else if (errorMsg.includes('NotFound')) {
        userFriendlyError = 'Microphone not found';
    }
    
    console.error('User-friendly error:', userFriendlyError);
    
    accuracyDisplay.textContent = 'Error - ' + userFriendlyError;
    accuracyDisplay.className = 'accuracy-score low';
    
    updateDebugOverlay(
        'ERROR',
        '--',
        '--',
        gameState.currentTargetWord || '--',
        userFriendlyError
    );
    
    setTimeout(() => {
        accuracyDisplay.textContent = '';
    }, 5000); // Show error longer
}

function cleanupRecognizer(recognizer) {
    if (recognizer) {
        recognizer.close();
        // Only clear if this recognizer is still the active one.
        if (gameState.speechRecognizer === recognizer) {
            gameState.speechRecognizer = null;
        }
    }
}

function stopCurrentRecognition() {
    if (gameState.speechRecognizer) {
        try {
            gameState.speechRecognizer.close();
        } catch (e) {
            // Best-effort cleanup; close() can throw if already disposed.
        }
        gameState.speechRecognizer = null;
    }
    gameState.isListening = false;
    stopAudioVisualizer();
}

function updateDebugOverlay(status, heard, score, expected, error) {
    if (debugStatus) debugStatus.textContent = status;
    if (debugHeard) debugHeard.textContent = heard;
    if (debugScore) debugScore.textContent = score;
    if (debugExpected) debugExpected.textContent = expected;
    if (debugError) {
        debugError.textContent = error;
        debugError.className = error !== 'None' ? 'debug-value error' : 'debug-value';
    }
}
