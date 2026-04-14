import React from 'react';

interface GameHUDProps {
  score: number;
  orbs: number;
}

const GameHUD: React.FC<GameHUDProps> = ({ score, orbs }) => {
  return (
    <div className="absolute inset-0 pointer-events-none safe-top safe-bottom">
      {/* Top Bar */}
      <div className="absolute top-0 left-0 right-0 flex justify-between items-start p-4">
        {/* Score */}
        <div className="bg-space-900/80 backdrop-blur-sm rounded-xl px-4 py-2 border-2 border-space-600">
          <p className="text-space-300 text-xs uppercase tracking-wider">Score</p>
          <p className="text-2xl font-black text-white">{score.toLocaleString()}</p>
        </div>
        
        {/* Orbs */}
        <div className="bg-space-900/80 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2 border-2 border-orbit-green">
          <div className="w-5 h-5 bg-orbit-green rounded-full animate-pulse" />
          <span className="text-white font-bold text-lg">{orbs}</span>
        </div>
      </div>
      
      {/* Tap Hint (only shown briefly at start) */}
      <div className="absolute bottom-20 left-0 right-0 text-center animate-pulse">
        <p className="text-space-300 text-sm">Tap to reverse orbit</p>
      </div>
    </div>
  );
};

export default GameHUD;
