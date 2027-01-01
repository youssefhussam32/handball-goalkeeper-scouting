
import type {
  ShotType,
  ScoutingAction,
} from "../types/scouting";

const SCORING_RULES: Record<
  ShotType,
  Partial<Record<ScoutingAction, number>>
> = {
  "9m": {
    Save: 1,
    Goal: -4,
  },

  "7m": {
    Save: 4,
    Goal: -2,
  },

  "6m": {
    Save: 3,
    Goal: -3,
  },

  Wing: {
    Save: 2,
    Goal: -2,
  },

  "Fastbreak Pass": {
    "Player Scores": 1,
    "Player Doesn't Score": 0,
    "Miss Pass": -2,
    "Goalkeeper Saves": 3,
    "Goalkeeper Assist": 1,
    "Opponent Scored": -1,
  },

  "Goalkeeper Shot": {
    "Goalkeeper Scores": 7,
    "Goalkeeper Misses": -2,
  },

  "Shot Out / Crossbar": {
    "Out / Crossbar": 0.5,
  },
};

export function calculatePoints(
  shotType: ShotType,
  action: ScoutingAction
): number {
  return SCORING_RULES[shotType][action] ?? 0;
}

export function calculatePlayerPoints(
  shotType: ShotType,
  action: ScoutingAction
): number {
  if (shotType !== "Fastbreak Pass") {
    return 0;
  }

  if (action === "Player Scores") {
    return 3;
  }

  if (action === "Goalkeeper Assist") {
    return 1;
  }

  return 0;
}
