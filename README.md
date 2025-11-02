# Beat Dasher - 3D Rhythm Game

[![Version](https://img.shields.io/badge/version-1.0.0--alpha-orange)](https://github.com/yourusername/beat-dasher-game)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A 3D rhythm game built with React, Three.js, and Web Audio API. Navigate through an endless tunnel on 4 lanes, avoiding obstacles and hitting notes synchronized with the music beats.

![Game Screenshot](screenshot.png) <!-- Add screenshot later -->

## 🎮 Gameplay

Beat Dasher is an immersive rhythm game where players:
- **Move through 4 lanes** in an endless 3D tunnel
- **Avoid obstacles** (barriers, jump hazards) and **collect notes** synchronized with music beats
- **React to the beat** - obstacles spawn based on detected BPM and beats
- **Score points** with perfect timing, building combos for multiplier bonuses
- **Customize difficulty** - choose from Easy (20% speed), Normal (100%), or Hard (200%)

## ✨ Features

### Core Gameplay
- 🎵 **Audio Analysis**: Real-time BPM detection and beat synchronization using Web Audio API
- 🎮 **4-Lane System**: Smooth lane switching with visual feedback
- 🚀 **Jump Mechanics**: Jump over obstacles with precise timing
- 🎯 **Precision Scoring**: Perfect, Good, and Miss timing windows
- 💥 **Combo System**: Build combos for score multipliers (up to 2.0x)

### Customization
- 🎚️ **Difficulty Levels**: 
  - **Easy**: 20% speed - Very slow, perfect for beginners
  - **Normal**: 100% speed - Standard gameplay
  - **Hard**: 200% speed - Fast-paced challenge
- 🎹 **Manual BPM Settings**: Override auto-detection with custom BPM (60-200 range)
- 🎨 **Beat-Reactive Visuals**: Visual effects that pulse and react to music

### Technical Features
- 📊 **Score Tracking**: Local storage for high scores per song
- 💾 **Game State Management**: Pause, resume, restart functionality
- 🎨 **3D Graphics**: Built with Three.js and React Three Fiber
- 🔊 **Audio Visualization**: Real-time bass energy analysis
- 📱 **Responsive Controls**: Keyboard and touch support

## 🎮 Controls

| Action | Key(s) |
|--------|--------|
| Move Left | **A** / **Left Arrow** |
| Move Right | **D** / **Right Arrow** |
| Jump | **Space** / **W** / **Up Arrow** |
| Pause/Resume | **P** / **ESC** |

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ 
- **npm** or **yarn**
- Modern web browser with Web Audio API support

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/yuliuspratama/beat-dasher-game.git
cd beat-dasher-game
```

2. **Install dependencies:**
```bash
npm install
```

3. **Add your music files:**
   - Place audio files (MP3, WAV, etc.) in the `public/Music/` directory
   - Supported formats: MP3, WAV, OGG, M4A

4. **Configure songs:**
   - Open `src/App.tsx`
   - Add your songs to the `SONGS` array:
   ```typescript
   {
     id: 'unique-song-id',
     name: 'Song Name',
     file: '/Music/your-song.mp3',
     difficulty: 'medium', // Metadata only, can be overridden
   }
   ```

5. **Start development server:**
```bash
npm run dev
```

6. **Open in browser:**
   - Navigate to `http://localhost:3000`
   - Select a song and difficulty
   - Start playing!

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory, ready for deployment.

## 📁 Project Structure

```
beat-dasher-game/
├── public/
│   └── Music/           # Audio files go here
├── src/
│   ├── components/      # React components
│   │   ├── GameCanvas.tsx    # Main 3D canvas
│   │   ├── Tunnel.tsx       # 3D tunnel rendering
│   │   ├── Player.tsx        # Player character
│   │   ├── Obstacle.tsx     # Obstacle rendering
│   │   └── UI/              # UI components
│   │       ├── SongSelect.tsx
│   │       ├── ScoreDisplay.tsx
│   │       └── GameOver.tsx
│   ├── hooks/           # Custom React hooks
│   │   ├── useAudioAnalysis.ts   # Audio loading & analysis
│   │   ├── useBeatDetection.ts   # Beat detection logic
│   │   ├── useGameState.ts       # Game state management
│   │   └── useControls.ts         # Input handling
│   ├── systems/         # Game systems
│   │   ├── audioSystem.ts        # Audio playback
│   │   └── obstacleSpawner.ts    # Obstacle generation
│   ├── utils/           # Utility functions
│   │   ├── audioUtils.ts         # Web Audio API helpers
│   │   ├── collisionSystem.ts    # Collision detection
│   │   ├── scoringSystem.ts      # Score calculation
│   │   ├── constants.ts          # Game constants
│   │   └── storage.ts            # Local storage
│   ├── types/           # TypeScript definitions
│   └── shaders/         # GLSL shaders (optional)
├── package.json
├── vite.config.ts       # Vite configuration
└── README.md
```

## 🛠️ Technologies

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Three.js** - 3D graphics library
- **@react-three/fiber** - React renderer for Three.js
- **@react-three/drei** - Useful helpers for R3F
- **Web Audio API** - Audio playback and analysis
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Styling (optional)

## 🎯 Game Mechanics

### Scoring System
- **Perfect Hit**: 100 points (within 0.1s window)
- **Good Hit**: 50 points (within 0.2s window)
- **Miss**: -10 points, breaks combo

### Combo Multiplier
- Combo increases with consecutive hits
- Multiplier formula: `1 + (combo × 0.1)`
- Maximum multiplier: 2.0x

### Health System
- Starting health: 100
- Miss penalty: -20 health
- Game over when health reaches 0

### Obstacle Types
1. **Note** (70% spawn rate): Collect for points
2. **Barrier** (20% spawn rate): Avoid or jump over
3. **Jump Hazard** (10% spawn rate): Must jump over

## ⚙️ Configuration

### Game Constants (`src/utils/constants.ts`)

Key settings you can adjust:
- `PLAYER_SPEED`: Base movement speed (default: 0.01)
- `DIFFICULTY_MULTIPLIERS`: Speed multipliers for each difficulty
- `OBSTACLE_SPAWN_DISTANCE`: How far ahead obstacles spawn
- `TIMING_WINDOWS`: Perfect/Good hit timing windows
- `SCORING`: Point values and combo settings

### BPM Detection

The game uses Web Audio API for BPM detection:
- Auto-detection from audio analysis
- Manual BPM override available in song select
- Beat generation based on detected/set BPM

## 🐛 Troubleshooting

### Audio not playing
- Ensure browser allows autoplay (may require user interaction)
- Check browser console for CORS errors
- Verify audio file format is supported

### Obstacles too fast/slow
- Adjust difficulty level (Easy mode is 20% speed)
- Modify `PLAYER_SPEED` in `constants.ts`
- Use manual BPM settings if auto-detection is off

### Performance issues
- Reduce obstacle spawn rate
- Lower visual effects quality
- Check browser WebGL support
- Disable other browser tabs/extensions

### Game not loading
- Clear browser cache
- Ensure all dependencies are installed (`npm install`)
- Check for console errors
- Verify Node.js version (18+)

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Use meaningful variable/function names
- Add comments for complex logic
- Test your changes before submitting PR

## 📝 Changelog

### v1.0.0-alpha (Current)
- Initial alpha release
- Core gameplay mechanics
- 4-lane movement system
- Beat-synchronized obstacles
- Difficulty levels (Easy, Normal, Hard)
- Manual BPM settings
- Score tracking with combos
- High score persistence

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Music tracks from royalty-free sources
- Three.js community for excellent documentation
- React Three Fiber for amazing React + Three.js integration

## 📧 Contact

For questions, suggestions, or issues, please open an issue on GitHub.

---

**Note**: This is an alpha version. Features and APIs may change in future releases.
