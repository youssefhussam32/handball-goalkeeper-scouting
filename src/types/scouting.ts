
export type ShotType =
  | "9m"
  | "7m"
  | "6m"
  | "Wing"
  | "Fastbreak Pass"
  | "Goalkeeper Shot"
  | "Shot Out / Crossbar";

export type ScoutingAction =
  | "Save"
  | "Goal"
  | "Out / Crossbar"
  | "Player Scores"
  | "Player Doesn't Score"
  | "Miss Pass"
  | "Goalkeeper Saves"
  | "Goalkeeper Assist"
  | "Opponent Scored"
  | "Goalkeeper Scores"
  | "Goalkeeper Misses";

export type ShotDifficulty = "Easy" | "Medium" | "Hard";

export interface ShotLocation {
  x: number;
  y: number;
}

export interface Match {
  id?: number;
  matchName: string;
  competition: string;
  matchDate: string;
  homeTeam: string;
  awayTeam: string;
  venue: string;
  createdAt: number;
  periodCount?: number;
  periodDurationMinutes?: number;
  shareId?: string;
  lastActiveAt?: number;
  selectedGoalkeeperId?: number;
}

export interface Goalkeeper {
  id?: number;
  matchId: number;
  name: string;
  jerseyNumber: string;
  createdAt: number;
  archivedAt?: number;
}

export interface ScoutingEvent {
  id?: number;
  matchId: number;
  goalkeeperId: number;
  time: number;
  period: number;
  shotType: ShotType;
  action: ScoutingAction;
  points: number;
  playerPoints?: number;
  createdAt: number;
  difficulty?: ShotDifficulty;
  shotOrigin?: ShotLocation;
  goalTarget?: ShotLocation;
}
