import { db } from "../db/database";
import type {
  Match,
  ScoutingAction,
  ShotType,
} from "../types/scouting";
import { calculatePoints } from "./scoring";

const MATCH_FILE_FORMAT = "handball-scouting-match";
const MATCH_FILE_VERSION = 1;
const DEFAULT_PERIOD_COUNT = 2;
const DEFAULT_PERIOD_DURATION_MINUTES = 30;
const MAX_PERIOD_COUNT = 12;
const MAX_PERIOD_DURATION_MINUTES = 180;

const shotTypes: ShotType[] = [
  "9m",
  "7m",
  "6m",
  "Wing",
  "Fastbreak Pass",
  "Goalkeeper Shot",
];

const actions: ScoutingAction[] = [
  "Save",
  "Goal",
  "Player Scores",
  "Player Doesn't Score",
  "Miss Pass",
  "Goalkeeper Scores",
  "Goalkeeper Misses",
];

interface SharedMatch {
  matchName: string;
  competition: string;
  matchDate: string;
  homeTeam: string;
  awayTeam: string;
  venue: string;
  createdAt: number;
  periodCount: number;
  periodDurationMinutes: number;
  selectedGoalkeeperSourceId?: number;
}

interface SharedGoalkeeper {
  sourceId: number;
  name: string;
  jerseyNumber: string;
  createdAt: number;
  archivedAt?: number;
}

interface SharedEvent {
  sourceGoalkeeperId: number;
  time: number;
  period: number;
  shotType: ShotType;
  action: ScoutingAction;
  points: number;
  createdAt: number;
}

interface MatchShareFile {
  format: typeof MATCH_FILE_FORMAT;
  version: typeof MATCH_FILE_VERSION;
  exportedAt: string;
  shareId: string;
  match: SharedMatch;
  goalkeepers: SharedGoalkeeper[];
  events: SharedEvent[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

function isShotType(value: unknown): value is ShotType {
  return shotTypes.some((shotType) => shotType === value);
}

function isScoutingAction(value: unknown): value is ScoutingAction {
  return actions.some((action) => action === value);
}

function createShareId() {
  if (typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }

  return Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("");
}

function safeFileName(value: string) {
  return (
    value.trim().replace(/[^a-z0-9-_]+/gi, "-").replace(/^-+|-+$/g, "") ||
    "handball-match"
  );
}

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function loadMatchData(matchId: number) {
  const match = await db.matches.get(matchId);

  if (!match) {
    throw new Error("This match could not be found.");
  }

  const [goalkeepers, events] = await Promise.all([
    db.goalkeepers.where("matchId").equals(matchId).toArray(),
    db.events.where("matchId").equals(matchId).toArray(),
  ]);

  return { match, goalkeepers, events };
}

export async function exportMatchAsJson(matchId: number) {
  const { match, goalkeepers, events } = await loadMatchData(matchId);

  if (match.id === undefined) {
    throw new Error("This match does not have a valid ID.");
  }

  const shareId = match.shareId ?? createShareId();

  if (match.shareId === undefined) {
    const updated = await db.matches.update(match.id, { shareId });

    if (updated !== 1) {
      throw new Error("Could not prepare this match for sharing.");
    }
  }

  const goalkeeperSourceIds = new Set<number>();
  const sharedGoalkeepers = goalkeepers.map((goalkeeper) => {
    if (goalkeeper.id === undefined) {
      throw new Error("A goalkeeper in this match has no valid ID.");
    }

    goalkeeperSourceIds.add(goalkeeper.id);

    return {
      sourceId: goalkeeper.id,
      name: goalkeeper.name,
      jerseyNumber: goalkeeper.jerseyNumber,
      createdAt: goalkeeper.createdAt,
      archivedAt: goalkeeper.archivedAt,
    };
  });

  const sharedMatch: SharedMatch = {
    matchName: match.matchName,
    competition: match.competition,
    matchDate: match.matchDate,
    homeTeam: match.homeTeam,
    awayTeam: match.awayTeam,
    venue: match.venue,
    createdAt: match.createdAt,
    periodCount: match.periodCount ?? DEFAULT_PERIOD_COUNT,
    periodDurationMinutes:
      match.periodDurationMinutes ?? DEFAULT_PERIOD_DURATION_MINUTES,
    selectedGoalkeeperSourceId: match.selectedGoalkeeperId,
  };

  if (
    sharedMatch.selectedGoalkeeperSourceId !== undefined &&
    !goalkeeperSourceIds.has(sharedMatch.selectedGoalkeeperSourceId)
  ) {
    sharedMatch.selectedGoalkeeperSourceId = undefined;
  }

  const file: MatchShareFile = {
    format: MATCH_FILE_FORMAT,
    version: MATCH_FILE_VERSION,
    exportedAt: new Date().toISOString(),
    shareId,
    match: sharedMatch,
    goalkeepers: sharedGoalkeepers,
    events: events.map((event) => ({
      sourceGoalkeeperId: event.goalkeeperId,
      time: event.time,
      period: event.period,
      shotType: event.shotType,
      action: event.action,
      points: event.points,
      createdAt: event.createdAt,
    })),
  };

  downloadBlob(
    new Blob([JSON.stringify(file, null, 2)], {
      type: "application/json",
    }),
    `${safeFileName(match.matchName)}.json`
  );
}

function parseMatchShareFile(value: unknown): MatchShareFile {
  if (
    !isRecord(value) ||
    value.format !== MATCH_FILE_FORMAT ||
    value.version !== MATCH_FILE_VERSION ||
    typeof value.exportedAt !== "string" ||
    typeof value.shareId !== "string" ||
    value.shareId.length === 0 ||
    !isRecord(value.match) ||
    !Array.isArray(value.goalkeepers) ||
    !Array.isArray(value.events)
  ) {
    throw new Error("This is not a supported match file.");
  }

  const match = value.match;
  const periodCount = match.periodCount;
  const periodDurationMinutes = match.periodDurationMinutes;

  if (
    typeof match.matchName !== "string" ||
    typeof match.competition !== "string" ||
    typeof match.matchDate !== "string" ||
    typeof match.homeTeam !== "string" ||
    typeof match.awayTeam !== "string" ||
    typeof match.venue !== "string" ||
    !isFiniteNumber(match.createdAt) ||
    match.createdAt < 0 ||
    !isPositiveInteger(periodCount) ||
    periodCount > MAX_PERIOD_COUNT ||
    !isPositiveInteger(periodDurationMinutes) ||
    periodDurationMinutes > MAX_PERIOD_DURATION_MINUTES
  ) {
    throw new Error("The match details in this file are invalid.");
  }

  const goalkeeperIds = new Set<number>();
  const goalkeepers: SharedGoalkeeper[] = value.goalkeepers.map((item) => {
    if (
      !isRecord(item) ||
      !isPositiveInteger(item.sourceId) ||
      goalkeeperIds.has(item.sourceId) ||
      typeof item.name !== "string" ||
      typeof item.jerseyNumber !== "string" ||
      !isFiniteNumber(item.createdAt) ||
      item.createdAt < 0 ||
      (item.archivedAt !== undefined &&
        (!isFiniteNumber(item.archivedAt) || item.archivedAt < 0))
    ) {
      throw new Error("A goalkeeper record in this file is invalid.");
    }

    goalkeeperIds.add(item.sourceId);

    return {
      sourceId: item.sourceId,
      name: item.name,
      jerseyNumber: item.jerseyNumber,
      createdAt: item.createdAt,
      archivedAt: item.archivedAt,
    };
  });

  const selectedGoalkeeperSourceId = match.selectedGoalkeeperSourceId;

  if (
    selectedGoalkeeperSourceId !== undefined &&
    (typeof selectedGoalkeeperSourceId !== "number" ||
      !Number.isInteger(selectedGoalkeeperSourceId) ||
      !goalkeeperIds.has(selectedGoalkeeperSourceId))
  ) {
    throw new Error("The selected goalkeeper in this file is invalid.");
  }

  const events: SharedEvent[] = value.events.map((item) => {
    if (
      !isRecord(item) ||
      !isPositiveInteger(item.sourceGoalkeeperId) ||
      !goalkeeperIds.has(item.sourceGoalkeeperId) ||
      !isNonNegativeInteger(item.time) ||
      item.time > periodDurationMinutes * 60 ||
      !isPositiveInteger(item.period) ||
      item.period > periodCount ||
      !isShotType(item.shotType) ||
      !isScoutingAction(item.action) ||
      !isFiniteNumber(item.points) ||
      !isFiniteNumber(item.createdAt) ||
      item.createdAt < 0
    ) {
      throw new Error("A scouting event in this file is invalid.");
    }

    const shotType = item.shotType;
    const action = item.action;

    if (calculatePoints(shotType, action) !== item.points) {
      throw new Error("A scouting event has an invalid points value.");
    }

    return {
      sourceGoalkeeperId: item.sourceGoalkeeperId,
      time: item.time,
      period: item.period,
      shotType,
      action,
      points: item.points,
      createdAt: item.createdAt,
    };
  });

  return {
    format: MATCH_FILE_FORMAT,
    version: MATCH_FILE_VERSION,
    exportedAt: value.exportedAt,
    shareId: value.shareId,
    match: {
      matchName: match.matchName,
      competition: match.competition,
      matchDate: match.matchDate,
      homeTeam: match.homeTeam,
      awayTeam: match.awayTeam,
      venue: match.venue,
      createdAt: match.createdAt,
      periodCount,
      periodDurationMinutes,
      selectedGoalkeeperSourceId:
        selectedGoalkeeperSourceId === undefined
          ? undefined
          : selectedGoalkeeperSourceId,
    },
    goalkeepers,
    events,
  };
}

export async function importMatchFromFile(file: File): Promise<Match> {
  const text = await file.text();
  let fileContents: unknown;

  try {
    fileContents = JSON.parse(text);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }

  const sharedFile = parseMatchShareFile(fileContents);
  let importedMatchId = 0;

  await db.transaction(
    "rw",
    db.matches,
    db.goalkeepers,
    db.events,
    async () => {
      const duplicate = await db.matches
        .filter((match) => match.shareId === sharedFile.shareId)
        .first();

      if (duplicate) {
        throw new Error("This match has already been imported.");
      }

      importedMatchId = await db.matches.add({
        ...sharedFile.match,
        shareId: sharedFile.shareId,
        lastActiveAt: Date.now(),
      });

      const goalkeeperIds = new Map<number, number>();

      for (const goalkeeper of sharedFile.goalkeepers) {
        const { sourceId, ...goalkeeperData } = goalkeeper;
        const newId = await db.goalkeepers.add({
          ...goalkeeperData,
          matchId: importedMatchId,
        });

        goalkeeperIds.set(sourceId, newId);
      }

      if (
        sharedFile.match.selectedGoalkeeperSourceId !== undefined
      ) {
        const selectedGoalkeeperId = goalkeeperIds.get(
          sharedFile.match.selectedGoalkeeperSourceId
        );

        if (selectedGoalkeeperId === undefined) {
          throw new Error("The selected goalkeeper could not be imported.");
        }

        await db.matches.update(importedMatchId, {
          selectedGoalkeeperId,
        });
      }

      const importedEvents = sharedFile.events.map((event) => {
        const goalkeeperId = goalkeeperIds.get(event.sourceGoalkeeperId);

        if (goalkeeperId === undefined) {
          throw new Error("A scouting event references an unknown goalkeeper.");
        }

        return {
          matchId: importedMatchId,
          goalkeeperId,
          time: event.time,
          period: event.period,
          shotType: event.shotType,
          action: event.action,
          points: event.points,
          createdAt: event.createdAt,
        };
      });

      if (importedEvents.length > 0) {
        await db.events.bulkAdd(importedEvents);
      }
    }
  );

  const importedMatch = await db.matches.get(importedMatchId);

  if (!importedMatch) {
    throw new Error("The imported match could not be loaded.");
  }

  return importedMatch;
}

