
import type { ShotType, ScoutingAction } from "../types/scouting";

const SCORING_RULES: Record<
  ShotType,
  Partial<Record<ScoutingAction, number>>
> = {
  "9m": {
    Save: 3,
    Goal: -2,
  },

  "7m": {
    Save: 4,
    Goal: -2,
  },

  "6m": {
    Save: 4,
    Goal: -2,
  },

  Wing: {
    Save: 2,
    Goal: -1,
  },

  "Fastbreak Pass": {
    "Player Scores": 5,
    "Player Doesn't Score": 0,
    "Miss Pass": -2,
  },

  "Goalkeeper Shot": {
    "Goalkeeper Scores": 7,
    "Goalkeeper Misses": -2,
  },
};

export function calculatePoints(
  shotType: ShotType,
  action: ScoutingAction
): number {
  return SCORING_RULES[shotType][action] ?? 0;
}
