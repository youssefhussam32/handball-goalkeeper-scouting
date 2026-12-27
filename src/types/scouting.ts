
export type ShotType =
  | "9m"
  | "7m"
  | "6m"
  | "Wing"
  | "Fastbreak Pass"
  | "Goalkeeper Shot";

export type ScoutingAction =
  | "Save"
  | "Goal"
  | "Player Scores"
  | "Player Doesn't Score"
  | "Miss Pass"
  | "Goalkeeper Scores"
  | "Goalkeeper Misses";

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
  createdAt: number;
}
