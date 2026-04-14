import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface GameState {
  // Progression
  highScore: number;
  totalOrbs: number;
  totalStars: number;
  gamesPlayed: number;
  
  // Unlocks
  unlockedSkins: string[];
  currentSkin: string;
  
  // Upgrades
  shieldLevel: number;
  magnetLevel: number;
  scoreMultiplierLevel: number;
  
  // Missions
  dailyMissions: Mission[];
  missionsCompleted: number;
  
  // Settings
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  musicVolume: number;
  sfxVolume: number;
}

export interface Mission {
  id: string;
  description: string;
  target: number;
  progress: number;
  reward: number;
  completed: boolean;
  claimed: boolean;
}

const defaultState: GameState = {
  highScore: 0,
  totalOrbs: 0,
  totalStars: 0,
  gamesPlayed: 0,
  unlockedSkins: ['default'],
  currentSkin: 'default',
  shieldLevel: 1,
  magnetLevel: 1,
  scoreMultiplierLevel: 1,
  dailyMissions: [],
  missionsCompleted: 0,
  soundEnabled: true,
  hapticsEnabled: true,
  musicVolume: 0.7,
  sfxVolume: 0.8,
};

interface GameActions {
  // Score methods
  addScore: (score: number) => void;
  resetRun: () => void;
  
  // Currency methods
  addOrbs: (amount: number) => void;
  addStars: (amount: number) => void;
  spendOrbs: (amount: number) => boolean;
  spendStars: (amount: number) => boolean;
  
  // Skin methods
  unlockSkin: (skinId: string) => void;
  equipSkin: (skinId: string) => void;
  
  // Upgrade methods
  upgradeShield: () => boolean;
  upgradeMagnet: () => boolean;
  upgradeScoreMultiplier: () => boolean;
  
  // Mission methods
  updateMissionProgress: (missionId: string, progress: number) => void;
  claimMissionReward: (missionId: string) => boolean;
  refreshDailyMissions: () => void;
  
  // Settings methods
  toggleSound: () => void;
  toggleHaptics: () => void;
  setMusicVolume: (volume: number) => void;
  setSfxVolume: (volume: number) => void;
}

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...defaultState,
      
      addScore: (score: number) => {
        const { scoreMultiplierLevel } = get();
        const multiplier = Math.pow(1.5, scoreMultiplierLevel - 1);
        const finalScore = Math.floor(score * multiplier);
        
        set((state) => ({
          highScore: Math.max(state.highScore, finalScore),
          gamesPlayed: state.gamesPlayed + 1,
        }));
      },
      
      resetRun: () => {
        // Reset run-specific state if needed
      },
      
      addOrbs: (amount: number) => {
        set((state) => ({ totalOrbs: state.totalOrbs + amount }));
      },
      
      addStars: (amount: number) => {
        set((state) => ({ totalStars: state.totalStars + amount }));
      },
      
      spendOrbs: (amount: number) => {
        const { totalOrbs } = get();
        if (totalOrbs >= amount) {
          set((state) => ({ totalOrbs: state.totalOrbs - amount }));
          return true;
        }
        return false;
      },
      
      spendStars: (amount: number) => {
        const { totalStars } = get();
        if (totalStars >= amount) {
          set((state) => ({ totalStars: state.totalStars - amount }));
          return true;
        }
        return false;
      },
      
      unlockSkin: (skinId: string) => {
        const { unlockedSkins } = get();
        if (!unlockedSkins.includes(skinId)) {
          set((state) => ({
            unlockedSkins: [...state.unlockedSkins, skinId],
          }));
        }
      },
      
      equipSkin: (skinId: string) => {
        const { unlockedSkins } = get();
        if (unlockedSkins.includes(skinId)) {
          set({ currentSkin: skinId });
        }
      },
      
      upgradeShield: () => {
        const { shieldLevel, totalOrbs } = get();
        const cost = Math.floor(100 * Math.pow(1.5, shieldLevel));
        if (totalOrbs >= cost && shieldLevel < 5) {
          set((state) => ({
            shieldLevel: state.shieldLevel + 1,
            totalOrbs: state.totalOrbs - cost,
          }));
          return true;
        }
        return false;
      },
      
      upgradeMagnet: () => {
        const { magnetLevel, totalOrbs } = get();
        const cost = Math.floor(100 * Math.pow(1.5, magnetLevel));
        if (totalOrbs >= cost && magnetLevel < 5) {
          set((state) => ({
            magnetLevel: state.magnetLevel + 1,
            totalOrbs: state.totalOrbs - cost,
          }));
          return true;
        }
        return false;
      },
      
      upgradeScoreMultiplier: () => {
        const { scoreMultiplierLevel, totalOrbs } = get();
        const cost = Math.floor(200 * Math.pow(1.5, scoreMultiplierLevel));
        if (totalOrbs >= cost && scoreMultiplierLevel < 5) {
          set((state) => ({
            scoreMultiplierLevel: state.scoreMultiplierLevel + 1,
            totalOrbs: state.totalOrbs - cost,
          }));
          return true;
        }
        return false;
      },
      
      updateMissionProgress: (missionId: string, progress: number) => {
        set((state) => ({
          dailyMissions: state.dailyMissions.map((mission) =>
            mission.id === missionId
              ? { ...mission, progress: Math.min(progress, mission.target) }
              : mission
          ),
        }));
      },
      
      claimMissionReward: (missionId: string) => {
        const { dailyMissions, totalOrbs } = get();
        const mission = dailyMissions.find((m) => m.id === missionId);
        
        if (mission && mission.completed && !mission.claimed) {
          set((state) => ({
            dailyMissions: state.dailyMissions.map((m) =>
              m.id === missionId ? { ...m, claimed: true } : m
            ),
            totalOrbs: totalOrbs + mission.reward,
            missionsCompleted: state.missionsCompleted + 1,
          }));
          return true;
        }
        return false;
      },
      
      refreshDailyMissions: () => {
        const missions: Mission[] = [
          {
            id: 'daily_1',
            description: 'Collect 50 Energy Orbs',
            target: 50,
            progress: 0,
            reward: 25,
            completed: false,
            claimed: false,
          },
          {
            id: 'daily_2',
            description: 'Reverse Orbit 30 Times',
            target: 30,
            progress: 0,
            reward: 20,
            completed: false,
            claimed: false,
          },
          {
            id: 'daily_3',
            description: 'Score 1000 Points',
            target: 1000,
            progress: 0,
            reward: 30,
            completed: false,
            claimed: false,
          },
        ];
        set({ dailyMissions: missions });
      },
      
      toggleSound: () => {
        set((state) => ({ soundEnabled: !state.soundEnabled }));
      },
      
      toggleHaptics: () => {
        set((state) => ({ hapticsEnabled: !state.hapticsEnabled }));
      },
      
      setMusicVolume: (volume: number) => {
        set({ musicVolume: Math.max(0, Math.min(1, volume)) });
      },
      
      setSfxVolume: (volume: number) => {
        set({ sfxVolume: Math.max(0, Math.min(1, volume)) });
      },
    }),
    {
      name: 'orbit-runner-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
