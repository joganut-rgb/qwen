import { useEffect, useRef, useState, useCallback } from 'react';
import { useGameStore } from './store/gameStore';
import { GameEngine } from './engine/GameEngine';
import MainMenu from './components/MainMenu';
import GameHUD from './components/GameHUD';
import GameOverScreen from './components/GameOverScreen';
import Shop from './components/Shop';
import CommandCenter from './components/CommandCenter';

type Screen = 'menu' | 'game' | 'gameover' | 'shop' | 'command';

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const animationFrameRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  
  const [currentScreen, setCurrentScreen] = useState<Screen>('menu');
  const [currentScore, setCurrentScore] = useState(0);
  const [orbsCollected, setOrbsCollected] = useState(0);
  
  const { addScore, addOrbs, hapticsEnabled, refreshDailyMissions } = useGameStore();
  
  // Initialize game engine
  useEffect(() => {
    if (canvasRef.current && !engineRef.current) {
      engineRef.current = new GameEngine(canvasRef.current);
      
      // Set up callbacks
      engineRef.current.onScoreChange = (score) => {
        setCurrentScore(score);
      };
      
      engineRef.current.onOrbCollect = (orbs) => {
        setOrbsCollected(orbs);
      };
      
      engineRef.current.onGameOver = (score, orbs) => {
        addScore(score);
        addOrbs(orbs);
        setTimeout(() => {
          setCurrentScreen('gameover');
        }, 500);
      };
      
      engineRef.current.onReversal = () => {
        if (hapticsEnabled && navigator.vibrate) {
          navigator.vibrate(10);
        }
      };
    }
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [addScore, addOrbs, hapticsEnabled]);
  
  // Game loop
  useEffect(() => {
    if (currentScreen !== 'game' || !engineRef.current) return;
    
    const gameLoop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const deltaTime = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;
      
      engineRef.current!.update(deltaTime);
      engineRef.current!.render();
      
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    };
    
    animationFrameRef.current = requestAnimationFrame(gameLoop);
    
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      lastTimeRef.current = 0;
    };
  }, [currentScreen]);
  
  // Handle input
  const handleInput = useCallback(() => {
    if (currentScreen === 'game' && engineRef.current) {
      engineRef.current.reverseOrbit();
    }
  }, [currentScreen]);
  
  useEffect(() => {
    const handleTouch = (e: TouchEvent) => {
      e.preventDefault();
      handleInput();
    };
    
    const handleClick = () => {
      handleInput();
    };
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        handleInput();
      }
    };
    
    window.addEventListener('touchstart', handleTouch, { passive: false });
    window.addEventListener('click', handleClick);
    window.addEventListener('keydown', handleKeyDown);
    
    return () => {
      window.removeEventListener('touchstart', handleTouch);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleInput]);
  
  // Start game
  const startGame = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.startGame();
      setCurrentScore(0);
      setOrbsCollected(0);
      setCurrentScreen('game');
    }
  }, []);
  
  // Navigate to menu and refresh missions
  const goToMenu = useCallback(() => {
    refreshDailyMissions();
    setCurrentScreen('menu');
  }, [refreshDailyMissions]);
  
  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-space-950 via-space-900 to-space-800" />
      
      {/* Stars background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-white rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              opacity: Math.random() * 0.7 + 0.3,
            }}
          />
        ))}
      </div>
      
      {/* Game Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ touchAction: 'none' }}
      />
      
      {/* UI Layers */}
      {currentScreen === 'menu' && (
        <MainMenu
          onStartGame={startGame}
          onOpenShop={() => setCurrentScreen('shop')}
          onOpenCommand={() => setCurrentScreen('command')}
        />
      )}
      
      {currentScreen === 'game' && (
        <GameHUD score={currentScore} orbs={orbsCollected} />
      )}
      
      {currentScreen === 'gameover' && (
        <GameOverScreen
          score={currentScore}
          orbs={orbsCollected}
          onRestart={startGame}
          onMenu={goToMenu}
        />
      )}
      
      {currentScreen === 'shop' && (
        <Shop onBack={() => setCurrentScreen('menu')} />
      )}
      
      {currentScreen === 'command' && (
        <CommandCenter onBack={() => setCurrentScreen('menu')} />
      )}
    </div>
  );
}

export default App;
