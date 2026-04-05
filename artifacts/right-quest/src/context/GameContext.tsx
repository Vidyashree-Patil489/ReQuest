import { createContext, useContext, useState, type ReactNode } from "react";

interface GameState {
  level: number;
  xp: number;
  xpToNext: number;
  trophies: number;
  completedMissions: Set<string>;
  unlockedIslands: Set<string>;
}

interface GameContextValue extends GameState {
  addXP: (amount: number) => void;
  completeMission: (key: string) => void;
  unlockIsland: (id: string) => void;
  isIslandUnlocked: (id: string) => boolean;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>({
    level: 1,
    xp: 0,
    xpToNext: 500,
    trophies: 0,
    completedMissions: new Set(),
    unlockedIslands: new Set(["education"]),
  });

  function addXP(amount: number) {
    setState((prev) => {
      let newXP = prev.xp + amount;
      let newLevel = prev.level;
      let newXPToNext = prev.xpToNext;
      while (newXP >= newXPToNext) {
        newXP -= newXPToNext;
        newLevel += 1;
        newXPToNext = Math.floor(newXPToNext * 1.3);
      }
      return { ...prev, xp: newXP, level: newLevel, xpToNext: newXPToNext };
    });
  }

  function completeMission(key: string) {
    setState((prev) => {
      const updated = new Set(prev.completedMissions);
      updated.add(key);
      const trophyBefore = Math.floor((updated.size - 1) / 3);
      const trophyAfter = Math.floor(updated.size / 3);
      return {
        ...prev,
        completedMissions: updated,
        trophies: prev.trophies + (trophyAfter > trophyBefore ? 1 : 0),
      };
    });
  }

  function unlockIsland(id: string) {
    setState((prev) => {
      const updated = new Set(prev.unlockedIslands);
      updated.add(id);
      return { ...prev, unlockedIslands: updated };
    });
  }

  function isIslandUnlocked(id: string) {
    return state.unlockedIslands.has(id);
  }

  return (
    <GameContext.Provider value={{ ...state, addXP, completeMission, unlockIsland, isIslandUnlocked }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used within GameProvider");
  return ctx;
}
