import React from 'react';

interface GameOverScreenProps {
  score: number;
  orbs: number;
  onRestart: () => void;
  onMenu: () => void;
}

const GameOverScreen: React.FC<GameOverScreenProps> = ({ score, orbs, onRestart, onMenu }) => {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm safe-top safe-bottom">
      <div className="bg-space-900 rounded-3xl p-8 border-4 border-orbit-pink shadow-2xl animate-pulse-glow max-w-sm mx-4">
        {/* Game Over Title */}
        <h2 className="text-4xl font-black text-white text-center mb-6">
          GAME OVER
        </h2>
        
        {/* Score Display */}
        <div className="bg-space-800 rounded-xl p-4 mb-4">
          <p className="text-space-300 text-sm uppercase tracking-wider mb-1">Final Score</p>
          <p className="text-4xl font-black text-orbit-purple">{score.toLocaleString()}</p>
        </div>
        
        {/* Orbs Collected */}
        <div className="bg-space-800 rounded-xl p-4 mb-6 flex items-center gap-3">
          <div className="w-8 h-8 bg-orbit-green rounded-full animate-pulse" />
          <div>
            <p className="text-space-300 text-xs uppercase tracking-wider">Orbs Collected</p>
            <p className="text-2xl font-bold text-white">{orbs}</p>
          </div>
        </div>
        
        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <button onClick={onRestart} className="btn-primary w-full">
            PLAY AGAIN
          </button>
          
          <button onClick={onMenu} className="btn-secondary w-full">
            MAIN MENU
          </button>
        </div>
        
        {/* Ad revival hint (for future implementation) */}
        <p className="text-space-400 text-xs text-center mt-4">
          Watch ad to revive? (Coming soon)
        </p>
      </div>
    </div>
  );
};

export default GameOverScreen;
