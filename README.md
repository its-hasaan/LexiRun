# 🏃 Shape Runner – 3D Voice-Controlled Endless Runner

Transform into shapes by pronouncing target words, dodge walls, and progress through five difficulty levels in this innovative 3D voice-controlled game powered by **Azure Speech SDK** and **Three.js**.

## 🎮 Features

- **Voice Recognition**: Speak target words clearly to transform your character into the required shape
- **5 Difficulty Levels**: 
  - Level 1 (Easy): Common words like "Apple", "Water", "Fire"
  - Level 2 (Moderate): Tricky spellings – "Island", "Wednesday", "February"
  - Level 3 (Tricky): Unusual pronunciation – "Anemone", "Epitome", "Hyperbole"
  - Level 4 (Hard): Complex patterns – "Worcestershire", "Onomatopoeia", "Colonel"
  - Level 5 (Expert): Very challenging – "Otorhinolaryngologist", "Schadenfreude"
- **Dynamic Audio Visualizer**: Real-time frequency bars respond to your voice
- **3D Graphics**: Endless runner with Three.js rendering
- **Keyboard Backup**: Press `1`, `2`, `3` to transform (Cube, Sphere, Cone)
- **Score Tracking**: Beat your high score on each difficulty
- **Pause & Resume**: Press SPACE to pause, change levels anytime

## 🚀 Quick Start

### Prerequisites
- Modern web browser with microphone access
- Azure Speech API key and region (free tier available)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/accent-game.git
   cd accent-game
   ```

2. **Get Azure Speech API credentials** (free tier: 5 audio hours/month)
   - Visit [Azure Speech Services](https://portal.azure.com/#create/Microsoft.CognitiveServicesSpeechServices)
   - Create a free account
   - Copy your **Subscription Key** and **Region**

3. **Update API credentials**
   - Open `js/config.js`
   - Replace the subscription key and region:
   ```javascript
   const AZURE_CONFIG = {
       subscriptionKey: 'YOUR_KEY_HERE',
       region: 'YOUR_REGION_HERE', // e.g., 'eastus'
       language: 'en-US',
       accuracyThreshold: 70
   };
   ```

4. **Run locally**
   ```bash
   python -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

## 🎯 How to Play

1. **Select a Level**: Click any difficulty button (1–5) to start
2. **Listen for Words**: Walls spawn with target words above them
3. **Speak Clearly**: Say the word to transform into the required shape
4. **Dodge**: Move through the cutout in the wall matching your shape
5. **Score**: Each successful dodge increases your score
6. **3 Lives**: Lose a life for each collision; game ends at 0 lives

### Controls
| Action | Voice | Keyboard |
|--------|-------|----------|
| Transform to Cube | Say "Cube" words | Press `1` |
| Transform to Sphere | Say "Sphere" words | Press `2` |
| Transform to Cone | Say "Cone" words | Press `3` |
| Pause/Resume | — | Press `SPACE` |
| Main Menu | — | Pause → Click "Main Menu" |

## 📁 Project Structure

```
accent-game/
├── index.html           # Main HTML file
├── css/
│   └── styles.css       # All styling (UI, animations, visualizer)
├── js/
│   ├── config.js        # Azure config & level words
│   ├── game.js          # Game loop & state management
│   ├── gameState.js     # Global game state
│   ├── speech.js        # Azure Speech SDK & audio visualizer
│   ├── player.js        # Player mesh & transformations
│   ├── walls.js         # Wall generation & collision zones
│   ├── collision.js     # Collision detection
│   ├── scene.js         # Three.js scene setup
│   ├── effects.js       # Visual effects (floats, feedback)
│   └── player.js        # Shape mesh rendering
├── .gitignore
└── README.md
```

## 🔧 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript (no frameworks)
- **3D Graphics**: [Three.js](https://threejs.org/) (r128)
- **Voice AI**: [Azure Speech SDK](https://aka.ms/csspeech/jsbrowserpackageraw)
- **Audio Visualization**: Web Audio API

## ⚙️ Configuration

Edit `js/config.js` to customize:
- **Speech Recognition Language**: Change `language: 'en-US'` to other locales
- **Accuracy Threshold**: Adjust `accuracyThreshold` (0–100) for easier/harder recognition
- **Game Speed**: Modify `floorSpeed` and `wallSpeed`
- **Wall Spawn Rate**: Change `wallSpawnInterval`

## 🎓 Learning Resources

- **Three.js**: [Documentation](https://threejs.org/docs/)
- **Azure Speech SDK**: [GitHub](https://github.com/Azure-Samples/cognitive-services-speech-sdk)
- **Web Audio API**: [MDN Guide](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

## 📝 License

This project is open source under the **MIT License**. See LICENSE file for details.

## 🙏 Credits & Attribution

- **Three.js** – 3D graphics library
- **Azure Speech Services** – Voice recognition & pronunciation assessment
- **Web Audio API** – Real-time audio visualization
- Inspired by endless runner games and voice-controlled interfaces

## 🐛 Troubleshooting

### Microphone not detected
- Check browser permissions (allow microphone access)
- Ensure mic is plugged in and working
- Try a different browser

### Speech recognition not working
- Verify Azure credentials in `config.js`
- Check internet connection
- Ensure you've selected a valid language in config

### Game not starting after clicking level
- Open DevTools (F12) → Console tab
- Check for red errors and share them

### Audio visualizer not showing
- Some older browsers don't support Web Audio API
- Update to Chrome, Firefox, or Edge (latest versions)

## 📸 Screenshots

*Coming soon!* – Deploy your game and add screenshots.

## 🤝 Contributing

Pull requests welcome! Please:
1. Fork the repo
2. Create a feature branch (`git checkout -b feature/awesome-feature`)
3. Commit changes (`git commit -m 'Add awesome feature'`)
4. Push to branch (`git push origin feature/awesome-feature`)
5. Open a Pull Request

## 🎮 Play Online

*Coming soon!* – Deploy to GitHub Pages or your hosting platform and add the live link here.

---

**Made with ❤️ for pronunciation practice through gaming**
