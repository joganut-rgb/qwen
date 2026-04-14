import React from 'react';
import { useGameStore } from '../store/gameStore';

interface ShopProps {
  onBack: () => void;
}

const SKINS = [
  { id: 'default', name: 'Classic Satellite', color: '#ec4899', cost: 0 },
  { id: 'retro', name: 'Retro Rocket', color: '#f97316', cost: 500 },
  { id: 'ufo', name: 'Alien UFO', color: '#22c55e', cost: 1000 },
  { id: 'comet', name: 'Comet Chaser', color: '#8b5cf6', cost: 1500 },
  { id: 'stealth', name: 'Stealth Drone', color: '#6b7280', cost: 2000 },
];

const UPGRADES = [
  { id: 'shield', name: 'Shield Duration', description: 'Longer protection from debris', maxLevel: 5 },
  { id: 'magnet', name: 'Magnet Range', description: 'Collect orbs from farther away', maxLevel: 5 },
  { id: 'multiplier', name: 'Score Multiplier', description: 'Earn more points per orb', maxLevel: 5 },
];

const Shop: React.FC<ShopProps> = ({ onBack }) => {
  const { 
    totalOrbs, 
    totalStars, 
    unlockedSkins, 
    currentSkin, 
    shieldLevel, 
    magnetLevel, 
    scoreMultiplierLevel,
    spendOrbs,
    unlockSkin,
    equipSkin,
    upgradeShield,
    upgradeMagnet,
    upgradeScoreMultiplier,
  } = useGameStore();

  const getUpgradeCost = (level: number, baseCost: number) => {
    return Math.floor(baseCost * Math.pow(1.5, level));
  };

  return (
    <div className="absolute inset-0 bg-space-950/95 backdrop-blur-sm safe-top safe-bottom overflow-auto">
      {/* Header */}
      <div className="sticky top-0 bg-space-900/90 backdrop-blur-sm p-4 border-b border-space-700 z-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-3xl font-black text-white">SHOP</h2>
          <button onClick={onBack} className="btn-secondary px-6 py-2">
            BACK
          </button>
        </div>
        
        {/* Currency */}
        <div className="flex gap-4">
          <div className="bg-space-800 rounded-full px-4 py-2 flex items-center gap-2">
            <div className="w-4 h-4 bg-orbit-green rounded-full" />
            <span className="text-white font-bold">{totalOrbs}</span>
          </div>
          <div className="bg-space-800 rounded-full px-4 py-2 flex items-center gap-2">
            <div className="w-4 h-4 bg-orbit-orange rounded-full" />
            <span className="text-white font-bold">{totalStars}</span>
          </div>
        </div>
      </div>

      <div className="p-4 space-y-8 pb-20">
        {/* Skins Section */}
        <section>
          <h3 className="text-xl font-bold text-white mb-4">SATELLITE SKINS</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {SKINS.map((skin) => {
              const isUnlocked = unlockedSkins.includes(skin.id);
              const isEquipped = currentSkin === skin.id;
              
              return (
                <div
                  key={skin.id}
                  className={`bg-space-800 rounded-xl p-4 border-2 ${
                    isEquipped ? 'border-orbit-purple' : 'border-space-600'
                  }`}
                >
                  {/* Preview */}
                  <div className="w-full h-20 rounded-lg mb-3 flex items-center justify-center" style={{ backgroundColor: skin.color + '40' }}>
                    <div className="w-10 h-6 rounded-full" style={{ backgroundColor: skin.color }} />
                  </div>
                  
                  <p className="text-white font-bold text-sm mb-1">{skin.name}</p>
                  
                  {isEquipped ? (
                    <p className="text-orbit-purple text-xs font-bold">EQUIPPED</p>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => equipSkin(skin.id)}
                      className="btn-secondary w-full text-sm py-2"
                    >
                      EQUIP
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        if (spendOrbs(skin.cost)) {
                          unlockSkin(skin.id);
                        }
                      }}
                      disabled={totalOrbs < skin.cost}
                      className={`w-full py-2 rounded-full font-bold text-sm ${
                        totalOrbs >= skin.cost
                          ? 'bg-orbit-purple hover:bg-violet-600 text-white'
                          : 'bg-space-700 text-space-400 cursor-not-allowed'
                      }`}
                    >
                      {skin.cost} Orbs
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Upgrades Section */}
        <section>
          <h3 className="text-xl font-bold text-white mb-4">UPGRADES</h3>
          <div className="space-y-4">
            {UPGRADES.map((upgrade) => {
              let currentLevel = 1;
              let upgradeFn = () => false;
              let baseCost = 100;
              
              switch (upgrade.id) {
                case 'shield':
                  currentLevel = shieldLevel;
                  upgradeFn = upgradeShield;
                  baseCost = 100;
                  break;
                case 'magnet':
                  currentLevel = magnetLevel;
                  upgradeFn = upgradeMagnet;
                  baseCost = 100;
                  break;
                case 'multiplier':
                  currentLevel = scoreMultiplierLevel;
                  upgradeFn = upgradeScoreMultiplier;
                  baseCost = 200;
                  break;
              }
              
              const cost = getUpgradeCost(currentLevel, baseCost);
              const isMaxed = currentLevel >= upgrade.maxLevel;
              
              return (
                <div
                  key={upgrade.id}
                  className="bg-space-800 rounded-xl p-4 border-2 border-space-600"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <p className="text-white font-bold">{upgrade.name}</p>
                      <p className="text-space-400 text-sm">{upgrade.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-orbit-purple font-bold">Lv. {currentLevel}/{upgrade.maxLevel}</p>
                    </div>
                  </div>
                  
                  {/* Level indicators */}
                  <div className="flex gap-1 mb-3">
                    {[...Array(upgrade.maxLevel)].map((_, i) => (
                      <div
                        key={i}
                        className={`flex-1 h-2 rounded-full ${
                          i < currentLevel ? 'bg-orbit-purple' : 'bg-space-700'
                        }`}
                      />
                    ))}
                  </div>
                  
                  {isMaxed ? (
                    <p className="text-orbit-green font-bold text-center text-sm">MAX LEVEL</p>
                  ) : (
                    <button
                      onClick={upgradeFn}
                      disabled={totalOrbs < cost}
                      className={`w-full py-3 rounded-full font-bold ${
                        totalOrbs >= cost
                          ? 'bg-orbit-purple hover:bg-violet-600 text-white'
                          : 'bg-space-700 text-space-400 cursor-not-allowed'
                      }`}
                    >
                      Upgrade ({cost} Orbs)
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Shop;
