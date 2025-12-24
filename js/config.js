// ==================== AZURE SPEECH CONFIGURATION ====================
const AZURE_CONFIG = {
    subscriptionKey: 'YOUR_AZURE_SPEECH_KEY_HERE', // Get from: https://portal.azure.com
    region: 'YOUR_REGION_HERE', // e.g., 'eastus', 'westus2', 'eastasia'
    language: 'en-US',
    accuracyThreshold: 70 // Minimum score to pass (lowered for testing)
};

// ==================== GAME CONFIGURATION ====================
const CONFIG = {
    floorSpeed: 7.27,
    wallSpawnInterval: 11000, // 11 seconds between obstacles
    wallSpeed: 7.27, // Distance 80 / speed 7.27 = ~11s arrival
    playerSize: 1.5,
    wallDistance: 80, // How far walls spawn
    collisionDistance: 2, // Distance for collision detection
};

// ==================== SHAPE TYPES ====================
const SHAPES = {
    CUBE: 'CUBE',
    SPHERE: 'SPHERE',
    CONE: 'CONE'
};

// ==================== TARGET WORDS BY LEVEL ====================
const LEVEL_WORDS = {
    1: [ // Easy - common single syllable words
        'Apple', 'Water', 'Hello', 'Fire', 'Earth',
        'Wind', 'Storm', 'Light', 'Moon', 'Star'
    ],
    2: [ // Easy-Moderate - tricky spellings but common words
        'Island', 'Wednesday', 'February', 'Salmon', 'Comfortable',
        'Recipe', 'Pronunciation', 'Clothes', 'Often', 'Listen'
    ],
    3: [ // Moderate - words with unusual pronunciation
        'Anemone', 'Epitome', 'Mischievous', 'Hyperbole', 'Rendezvous',
        'Quinoa', 'Aisle', 'Choir', 'Subtle', 'Debut'
    ],
    4: [ // Hard - complex pronunciation patterns
        'Worcestershire', 'Onomatopoeia', 'Colonel', 'Squirrel', 'Phlegm',
        'Nuclear', 'Pharmaceutical', 'Hierarchy', 'Conscience', 'Thoroughly'
    ],
    5: [ // Expert - very challenging words
        'Otorhinolaryngologist', 'Sesquipedalian', 'Schadenfreude', 'Bourgeois', 'Entrepreneur',
        'Isthmus', 'Synecdoche', 'Sphygmomanometer', 'Ophthalmology', 'Mnemonic'
    ]
};

// Current level (default to 1)
let currentLevel = 1;

// Get target words for current level
function getTargetWords() {
    return LEVEL_WORDS[currentLevel] || LEVEL_WORDS[1];
}

// Legacy support - will use level 1 by default
const TARGET_WORDS = LEVEL_WORDS[1];
