
import { createContext, useContext } from "react";

import type {
  Match,
  Goalkeeper,
  ScoutingAction,
  ScoutingEvent,
  ShotType,
  ShotLocation,
  ShotDifficulty,
} from "../../types/scouting";

export type ScoutingContextValue = {
  // Match management
  activeMatch: Match | null;
  setActiveMatch: (match: Match | null) => void;
  selectMatch: (match: Match) => Promise<void>;
  createMatch: (
    match: Omit<Match, "id" | "createdAt">
  ) => Promise<Match>;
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
  updateGoalkeeper: (
    goalkeeperId: number,
    name: string,
    jerseyNumber: string
  ) => Promise<void>;
  archiveGoalkeeper: (goalkeeperId: number) => Promise<void>;

  // Scouting data
  events: ScoutingEvent[];

  // Timer and statistics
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

  // Event recording
  recordEvent: (
    shotType: ShotType,
    action: ScoutingAction,
    locations?: {
      shotOrigin?: ShotLocation;
      goalTarget?: ShotLocation;
    },
    difficulty?: ShotDifficulty
  ) => Promise<void>;

  undoLastEvent: () => Promise<void>;
};

export const ScoutingContext =
  createContext<ScoutingContextValue | null>(null);

export function useScouting() {
  const context = useContext(ScoutingContext);

  if (!context) {
    throw new Error(
      "useScouting must be used inside ScoutingProvider."
    );
  }

  return context;
}
