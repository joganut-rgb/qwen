import React from 'react';
import { useGameStore } from '../store/gameStore';

interface MainMenuProps {
  onStartGame: () => void;
  onOpenShop: () => void;
  onOpenCommand: () => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onStartGame, onOpenShop, onOpenCommand }) => {
  const { highScore, totalOrbs, totalStars } = useGameStore();

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center safe-top safe-bottom">
      {/* Title */}
      <div className="mb-8 text-center animate-float">
        <h1 className="text-5xl md:text-6xl font-black text-white mb-2 drop-shadow-lg">
          ORBIT RUNNER
        </h1>
        <p className="text-xl md:text-2xl text-orbit-purple font-bold">
          GRAVITY DASH
        </p>
      </div>

      {/* High Score Display */}
      <div className="mb-8 bg-space-900/80 backdrop-blur-sm rounded-2xl px-6 py-4 border-2 border-space-700">
        <p className="text-space-300 text-sm uppercase tracking-wider mb-1">Best Score</p>
        <p className="text-3xl font-black text-white">{highScore.toLocaleString()}</p>
      </div>

      {/* Currency Display */}
      <div className="flex gap-4 mb-8">
        <div className="bg-space-900/80 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2 border-2 border-orbit-green">
          <div className="w-4 h-4 bg-orbit-green rounded-full" />
          <span className="text-white font-bold">{totalOrbs}</span>
        </div>
        <div className="bg-space-900/80 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2 border-2 border-orbit-orange">
          <div className="w-4 h-4 bg-orbit-orange rounded-full" />
          <span className="text-white font-bold">{totalStars}</span>
        </div>
      </div>

      {/* Menu Buttons */}
      <div className="flex flex-col gap-4 w-64">
        <button onClick={onStartGame} className="btn-primary text-xl">
          PLAY
        </button>
        
        <button onClick={onOpenShop} className="btn-secondary">
          SHOP
        </button>
        
        <button onClick={onOpenCommand} className="btn-secondary">
          COMMAND CENTER
        </button>
      </div>

      {/* Instructions */}
      <div className="mt-12 text-center text-space-300 text-sm max-w-xs">
        <p className="mb-2">Tap or press SPACE to reverse orbit direction</p>
        <p>Avoid debris • Collect energy orbs</p>
      </div>
    </div>
  );
};

export default MainMenu;
