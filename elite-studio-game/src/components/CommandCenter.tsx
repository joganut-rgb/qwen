import React from 'react';
import { useGameStore, Mission } from '../store/gameStore';

interface CommandCenterProps {
  onBack: () => void;
}

const CommandCenter: React.FC<CommandCenterProps> = ({ onBack }) => {
  const { 
    highScore, 
    totalOrbs, 
    totalStars, 
    gamesPlayed, 
    missionsCompleted,
    dailyMissions,
    claimMissionReward,
  } = useGameStore();

  return (
    <div className="absolute inset-0 bg-space-950/95 backdrop-blur-sm safe-top safe-bottom overflow-auto">
      {/* Header */}
      <div className="sticky top-0 bg-space-900/90 backdrop-blur-sm p-4 border-b border-space-700 z-10">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black text-white">COMMAND CENTER</h2>
          <button onClick={onBack} className="btn-secondary px-6 py-2">
            BACK
          </button>
        </div>
      </div>

      <div className="p-4 space-y-6 pb-20">
        {/* Lifetime Stats */}
        <section className="bg-space-800 rounded-2xl p-6 border-2 border-space-600">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>📊</span> LIFETIME STATS
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-space-900 rounded-xl p-4">
              <p className="text-space-400 text-xs uppercase tracking-wider mb-1">High Score</p>
              <p className="text-2xl font-black text-orbit-purple">{highScore.toLocaleString()}</p>
            </div>
            
            <div className="bg-space-900 rounded-xl p-4">
              <p className="text-space-400 text-xs uppercase tracking-wider mb-1">Games Played</p>
              <p className="text-2xl font-black text-white">{gamesPlayed}</p>
            </div>
            
            <div className="bg-space-900 rounded-xl p-4">
              <p className="text-space-400 text-xs uppercase tracking-wider mb-1">Total Orbs</p>
              <p className="text-2xl font-black text-orbit-green">{totalOrbs.toLocaleString()}</p>
            </div>
            
            <div className="bg-space-900 rounded-xl p-4">
              <p className="text-space-400 text-xs uppercase tracking-wider mb-1">Total Stars</p>
              <p className="text-2xl font-black text-orbit-orange">{totalStars.toLocaleString()}</p>
            </div>
            
            <div className="bg-space-900 rounded-xl p-4 col-span-2">
              <p className="text-space-400 text-xs uppercase tracking-wider mb-1">Missions Completed</p>
              <p className="text-2xl font-black text-orbit-pink">{missionsCompleted}</p>
            </div>
          </div>
        </section>

        {/* Daily Missions */}
        <section className="bg-space-800 rounded-2xl p-6 border-2 border-space-600">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>🎯</span> DAILY MISSIONS
          </h3>
          
          {dailyMissions.length === 0 ? (
            <p className="text-space-400 text-center py-8">No active missions</p>
          ) : (
            <div className="space-y-4">
              {dailyMissions.map((mission: Mission) => {
                const progressPercent = (mission.progress / mission.target) * 100;
                const isComplete = mission.progress >= mission.target;
                const isClaimed = mission.claimed;
                
                return (
                  <div
                    key={mission.id}
                    className={`bg-space-900 rounded-xl p-4 border-2 ${
                      isClaimed 
                        ? 'border-space-700 opacity-60' 
                        : isComplete 
                          ? 'border-orbit-green' 
                          : 'border-space-600'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <p className="text-white font-bold">{mission.description}</p>
                      <p className="text-orbit-orange font-bold text-sm">+{mission.reward} 🟢</p>
                    </div>
                    
                    {/* Progress bar */}
                    <div className="relative h-4 bg-space-700 rounded-full mb-2 overflow-hidden">
                      <div
                        className={`absolute left-0 top-0 h-full rounded-full transition-all duration-300 ${
                          isComplete ? 'bg-orbit-green' : 'bg-orbit-purple'
                        }`}
                        style={{ width: `${Math.min(progressPercent, 100)}%` }}
                      />
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <p className="text-space-400 text-sm">
                        {mission.progress} / {mission.target}
                      </p>
                      
                      {isComplete && !isClaimed ? (
                        <button
                          onClick={() => claimMissionReward(mission.id)}
                          className="btn-primary text-sm py-2 px-4"
                        >
                          CLAIM REWARD
                        </button>
                      ) : isClaimed ? (
                        <p className="text-orbit-green font-bold text-sm">CLAIMED ✓</p>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Tips Section */}
        <section className="bg-space-800 rounded-2xl p-6 border-2 border-space-600">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>💡</span> PRO TIPS
          </h3>
          
          <ul className="space-y-3 text-space-300 text-sm">
            <li className="flex items-start gap-2">
              <span className="text-orbit-purple">•</span>
              <span>Reverse orbit just before debris hits for maximum efficiency</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orbit-purple">•</span>
              <span>Legendary orbs (orange) are worth 5x normal orbs!</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orbit-purple">•</span>
              <span>Upgrade your score multiplier early for better long-term gains</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orbit-purple">•</span>
              <span>The magnet upgrade helps collect distant orbs automatically</span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  );
};

export default CommandCenter;
