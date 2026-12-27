import { createContext, useContext } from "react";

import type {
  Match,
  Goalkeeper,
  ScoutingAction,
  ScoutingEvent,
  ShotType,
} from "../../types/scouting";

export type ScoutingContextValue = {
  // Match management
  activeMatch: Match | null;
  setActiveMatch: (match: Match | null) => void;
  selectMatch: (match: Match) => Promise<void>;
  createMatch: (match: Omit<Match, "id" | "createdAt">) => Promise<Match>;

  // Match deletion
  deleteMatch: (matchId: number) => Promise<void>;
  deleteAllMatches: () => Promise<void>;

  // Goalkeeper management
  goalkeepers: Goalkeeper[];
  selectedGoalkeeper: Goalkeeper | null;
  setSelectedGoalkeeper: (goalkeeper: Goalkeeper | null) => void;
  addGoalkeeper: (
    name: string,
    jerseyNumber: string
  ) => Promise<Goalkeeper>;

  // Goalkeeper archival
  archiveGoalkeeper: (goalkeeperId: number) => Promise<void>;

  // Scouting data
  events: ScoutingEvent[];
  elapsedTime: number;
  currentPeriod: number;
  isRunning: boolean;
  totalPoints: number;
  positiveEvents: number;
  negativeEvents: number;

  // Timer controls
  startMatch: () => void;
  startNextPeriod: () => void;
  returnToPreviousPeriod: () => void;
  pauseMatch: () => void;
  resetTimer: () => void;

  // Event controls
  recordEvent: (
    shotType: ShotType,
    action: ScoutingAction
  ) => Promise<void>;

  undoLastEvent: () => Promise<void>;
};

export const ScoutingContext =
  createContext<ScoutingContextValue | null>(null);

export function useScouting() {
  const context = useContext(ScoutingContext);

  if (context === null) {
    throw new Error("useScouting must be used within a ScoutingProvider");
  }

  return context;
}