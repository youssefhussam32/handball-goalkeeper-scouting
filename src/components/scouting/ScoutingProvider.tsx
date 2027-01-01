
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PropsWithChildren,
} from "react";

import { db } from "../../db/database";

import type {
  Match,
  Goalkeeper,
  ScoutingAction,
  ScoutingEvent,
  ShotType,
  ShotLocation,
  ShotDifficulty,
} from "../../types/scouting";

import {
  calculatePoints,
  calculatePlayerPoints,
} from "../../utils/scoring";

import {
  ScoutingContext,
  type ScoutingContextValue,
} from "./ScoutingContext";

const DEFAULT_PERIOD_COUNT = 2;
const DEFAULT_PERIOD_DURATION_MINUTES = 30;
const TIMER_STORAGE_PREFIX = "handball-scouting-timer-";

interface PersistedTimerState {
  currentPeriod: number;
  elapsedSeconds: number;
  periodElapsedSeconds: number[];
  isRunning: boolean;
  startedAt: number | null;
}

const DEFENSIVE_SHOT_TYPES: ShotType[] = [
  "9m",
  "7m",
  "6m",
  "Wing",
];

export function ScoutingProvider({ children }: PropsWithChildren) {
  // Match and goalkeeper selection
  const [activeMatch, setActiveMatchState] = useState<Match | null>(null);
  const [goalkeepers, setGoalkeepers] = useState<Goalkeeper[]>([]);
  const [selectedGoalkeeper, setSelectedGoalkeeperState] =
    useState<Goalkeeper | null>(null);

  // Scouting data
  const [events, setEvents] = useState<ScoutingEvent[]>([]);

  // Timer
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentPeriod, setCurrentPeriod] = useState(1);
  const [isRunning, setIsRunning] = useState(false);
  const [timerReadyMatchId, setTimerReadyMatchId] = useState<number | null>(
    null
  );

  const startTimestamp = useRef<number | null>(null);
  const baseElapsedTime = useRef(0);

  const periodElapsed = useRef<Record<number, number>>({
    1: 0,
  });

  const eventsRequestId = useRef(0);

  const setSelectedGoalkeeper = (goalkeeper: Goalkeeper | null) => {
    setSelectedGoalkeeperState(goalkeeper);

    if (
      activeMatch?.id === undefined ||
      (goalkeeper !== null && goalkeeper.matchId !== activeMatch.id)
    ) {
      return;
    }

    const matchId = activeMatch.id;
    const selectedGoalkeeperId = goalkeeper?.id;

    void db.matches
      .update(matchId, { selectedGoalkeeperId })
      .then(() => {
        setActiveMatchState((current) =>
          current?.id === matchId
            ? { ...current, selectedGoalkeeperId }
            : current
        );
      })
      .catch((error: unknown) => {
        console.error("Could not save the selected goalkeeper:", error);
      });
  };

  // Restore the most recently active match on startup.
  useEffect(() => {
    let isMounted = true;

    const loadMatches = async () => {
      const savedMatches = await db.matches.toArray();

      const latestMatch = savedMatches.sort(
        (a, b) =>
          (b.lastActiveAt ?? b.createdAt) -
          (a.lastActiveAt ?? a.createdAt)
      )[0];

      if (isMounted && latestMatch) {
        setActiveMatchState(latestMatch);
      }
    };

    void loadMatches();

    return () => {
      isMounted = false;
    };
  }, []);

  // Load goalkeepers whenever the active match changes.
  useEffect(() => {
    let isMounted = true;

    eventsRequestId.current += 1;

    setSelectedGoalkeeperState(null);
    setGoalkeepers([]);
    setEvents([]);

    const loadGoalkeepers = async () => {
      if (!activeMatch?.id) return;

      const savedGoalkeepers = await db.goalkeepers
        .where("matchId")
        .equals(activeMatch.id)
        .toArray();

      if (!isMounted) return;

      const activeGoalkeepers = savedGoalkeepers.filter(
        (goalkeeper) => goalkeeper.archivedAt === undefined
      );

      setGoalkeepers(activeGoalkeepers);

      const restoredGoalkeeper =
        activeGoalkeepers.find(
          (goalkeeper) =>
            goalkeeper.id === activeMatch.selectedGoalkeeperId
        ) ??
        activeGoalkeepers[0] ??
        null;

      setSelectedGoalkeeperState(restoredGoalkeeper);
    };

    void loadGoalkeepers();

    return () => {
      isMounted = false;
    };
  }, [activeMatch?.id]);

  // Restore the active match's timer after loading or refreshing.
  useEffect(() => {
    const matchId = activeMatch?.id;
    const periodCount = activeMatch?.periodCount ?? DEFAULT_PERIOD_COUNT;

    const periodDuration =
      (activeMatch?.periodDurationMinutes ??
        DEFAULT_PERIOD_DURATION_MINUTES) * 60;

    setTimerReadyMatchId(null);
    setIsRunning(false);

    startTimestamp.current = null;
    baseElapsedTime.current = 0;

    periodElapsed.current = {
      1: 0,
    };

    setElapsedTime(0);
    setCurrentPeriod(1);

    if (matchId === undefined) return;

    try {
      const saved = localStorage.getItem(
        `${TIMER_STORAGE_PREFIX}${matchId}`
      );

      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PersistedTimerState>;
        const savedPeriods = parsed.periodElapsedSeconds;

        if (
          typeof parsed.currentPeriod !== "number" ||
          !Number.isInteger(parsed.currentPeriod) ||
          parsed.currentPeriod < 1 ||
          parsed.currentPeriod > periodCount ||
          typeof parsed.elapsedSeconds !== "number" ||
          !Number.isFinite(parsed.elapsedSeconds) ||
          parsed.elapsedSeconds < 0 ||
          typeof parsed.isRunning !== "boolean" ||
          !Array.isArray(savedPeriods) ||
          savedPeriods.length !== periodCount ||
          !savedPeriods.every(
            (seconds) =>
              typeof seconds === "number" &&
              Number.isFinite(seconds) &&
              seconds >= 0
          ) ||
          (parsed.isRunning &&
            (typeof parsed.startedAt !== "number" ||
              !Number.isFinite(parsed.startedAt) ||
              parsed.startedAt > Date.now()))
        ) {
          throw new Error("Saved match timer data is invalid.");
        }

        const restoredPeriods: Record<number, number> = {};

        for (let period = 1; period <= periodCount; period += 1) {
          restoredPeriods[period] = Math.min(
            savedPeriods[period - 1],
            periodDuration
          );
        }

        const restoredStartedAt = parsed.startedAt ?? Date.now();

        const restoredTime = parsed.isRunning
          ? parsed.elapsedSeconds +
            (Date.now() - restoredStartedAt) / 1000
          : parsed.elapsedSeconds;

        const currentTime = Math.min(restoredTime, periodDuration);

        const shouldResume =
          parsed.isRunning && restoredTime < periodDuration;

        restoredPeriods[parsed.currentPeriod] = currentTime;

        periodElapsed.current = restoredPeriods;

        baseElapsedTime.current = shouldResume
          ? parsed.elapsedSeconds
          : currentTime;

        startTimestamp.current = shouldResume
          ? restoredStartedAt
          : null;

        setCurrentPeriod(parsed.currentPeriod);
        setElapsedTime(currentTime);
        setIsRunning(shouldResume);
      }
    } catch (error) {
      console.error("Could not restore the match timer:", error);
    }

    setTimerReadyMatchId(matchId);
  }, [
    activeMatch?.id,
    activeMatch?.periodCount,
    activeMatch?.periodDurationMinutes,
  ]);

  // Keep timer state available after refresh.
  useEffect(() => {
    if (
      activeMatch?.id === undefined ||
      timerReadyMatchId !== activeMatch.id
    ) {
      return;
    }

    const periodCount = activeMatch.periodCount ?? DEFAULT_PERIOD_COUNT;

    const savedTimer: PersistedTimerState = {
      currentPeriod,
      elapsedSeconds: isRunning ? baseElapsedTime.current : elapsedTime,
      periodElapsedSeconds: Array.from(
        { length: periodCount },
        (_, index) => periodElapsed.current[index + 1] ?? 0
      ),
      isRunning,
      startedAt: isRunning ? startTimestamp.current : null,
    };

    try {
      localStorage.setItem(
        `${TIMER_STORAGE_PREFIX}${activeMatch.id}`,
        JSON.stringify(savedTimer)
      );
    } catch (error) {
      console.error("Could not save the match timer:", error);
    }
  }, [
    activeMatch?.id,
    activeMatch?.periodCount,
    currentPeriod,
    elapsedTime,
    isRunning,
    timerReadyMatchId,
  ]);

  // Calculate the current elapsed time.
  const getCurrentTime = useCallback(() => {
    if (!isRunning || startTimestamp.current === null) {
      return elapsedTime;
    }

    return (
      baseElapsedTime.current +
      (Date.now() - startTimestamp.current) / 1000
    );
  }, [elapsedTime, isRunning]);

  // Load events for the selected goalkeeper.
  const loadEvents = useCallback(async () => {
    const requestId = ++eventsRequestId.current;

    if (!activeMatch?.id || !selectedGoalkeeper?.id) {
      setEvents([]);
      return;
    }

    const savedEvents = await db.events
      .where("matchId")
      .equals(activeMatch.id)
      .and((event) => event.goalkeeperId === selectedGoalkeeper.id)
      .sortBy("id");

    if (requestId !== eventsRequestId.current) return;

    setEvents(savedEvents);
  }, [activeMatch?.id, selectedGoalkeeper?.id]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  const periodDuration =
    (activeMatch?.periodDurationMinutes ??
      DEFAULT_PERIOD_DURATION_MINUTES) * 60;

  // Update timer and automatically stop when the period ends.
  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      const currentTime = getCurrentTime();

      if (currentTime >= periodDuration) {
        periodElapsed.current[currentPeriod] = periodDuration;

        baseElapsedTime.current = periodDuration;
        startTimestamp.current = null;

        setElapsedTime(periodDuration);
        setIsRunning(false);

        return;
      }

      periodElapsed.current[currentPeriod] = currentTime;
      setElapsedTime(currentTime);
    }, 1000);

    return () => window.clearInterval(interval);
  }, [isRunning, getCurrentTime, currentPeriod, periodDuration]);

  // Safely select a different match.
  const selectMatch = async (match: Match) => {
    if (isRunning) {
      throw new Error("Pause the match timer before switching matches.");
    }

    if (match.id === undefined) {
      throw new Error("This match does not have a valid ID.");
    }

    if (match.id === activeMatch?.id) return;

    const savedMatch = await db.matches.get(match.id);

    if (!savedMatch) {
      throw new Error("This match could not be found in the database.");
    }

    const lastActiveAt = Date.now();

    await db.matches.update(match.id, { lastActiveAt });

    setActiveMatchState({ ...savedMatch, lastActiveAt });
  };

  const setActiveMatch = (match: Match | null) => {
    if (isRunning) return;

    setActiveMatchState(match);
  };

  // Start or resume the current period.
  const startMatch = () => {
    if (
      isRunning ||
      !activeMatch?.id ||
      !selectedGoalkeeper?.id ||
      elapsedTime >= periodDuration
    ) {
      return;
    }

    baseElapsedTime.current = elapsedTime;
    startTimestamp.current = Date.now();

    setIsRunning(true);
  };

  // Move to the next period.
  const startNextPeriod = () => {
    if (
      isRunning ||
      currentPeriod >= (activeMatch?.periodCount ?? DEFAULT_PERIOD_COUNT) ||
      !activeMatch?.id ||
      !selectedGoalkeeper?.id
    ) {
      return;
    }

    periodElapsed.current[currentPeriod] = Math.min(
      elapsedTime,
      periodDuration
    );

    const nextPeriod = currentPeriod + 1;
    const nextPeriodTime = periodElapsed.current[nextPeriod] ?? 0;

    setCurrentPeriod(nextPeriod);
    setElapsedTime(nextPeriodTime);

    baseElapsedTime.current = nextPeriodTime;
    startTimestamp.current = null;

    setIsRunning(false);
  };

  // Return to the previous period.
  const returnToPreviousPeriod = () => {
    if (currentPeriod <= 1) return;

    const currentTime = Math.min(
      isRunning ? getCurrentTime() : elapsedTime,
      periodDuration
    );

    periodElapsed.current[currentPeriod] = currentTime;

    startTimestamp.current = null;

    const previousPeriod = currentPeriod - 1;
    const previousPeriodTime = periodElapsed.current[previousPeriod] ?? 0;

    baseElapsedTime.current = previousPeriodTime;

    setIsRunning(false);
    setCurrentPeriod(previousPeriod);
    setElapsedTime(previousPeriodTime);
  };

  // Pause the current period.
  const pauseMatch = () => {
    if (!isRunning) return;

    const currentTime = Math.min(
      getCurrentTime(),
      periodDuration
    );

    periodElapsed.current[currentPeriod] = currentTime;

    baseElapsedTime.current = currentTime;
    startTimestamp.current = null;

    setElapsedTime(currentTime);
    setIsRunning(false);
  };

  // Reset only the current period.
  const resetTimer = () => {
    if (isRunning) return;

    periodElapsed.current[currentPeriod] = 0;

    baseElapsedTime.current = 0;
    startTimestamp.current = null;

    setElapsedTime(0);
  };

  // Create a new match.
  const createMatch = async (
    match: Omit<Match, "id" | "createdAt">
  ): Promise<Match> => {
    if (isRunning) {
      throw new Error("Pause the match timer before creating a new match.");
    }

    const now = Date.now();

    const matchToSave = {
      ...match,
      createdAt: now,
      lastActiveAt: now,
    };

    const id = await db.matches.add(matchToSave);

    const savedMatch: Match = {
      ...matchToSave,
      id,
    };

    setActiveMatchState(savedMatch);

    return savedMatch;
  };

  // Add a goalkeeper to the active match.
  const addGoalkeeper = async (
    name: string,
    jerseyNumber: string
  ): Promise<Goalkeeper> => {
    if (activeMatch?.id === undefined) {
      throw new Error("Select a match before adding a goalkeeper.");
    }

    const goalkeeperToSave = {
      matchId: activeMatch.id,
      name,
      jerseyNumber,
      createdAt: Date.now(),
    };

    const id = await db.goalkeepers.add(goalkeeperToSave);

    const savedGoalkeeper: Goalkeeper = {
      ...goalkeeperToSave,
      id,
    };

    setGoalkeepers((current) => [...current, savedGoalkeeper]);
    setSelectedGoalkeeper(savedGoalkeeper);

    return savedGoalkeeper;
  };

  const updateGoalkeeper = async (
    goalkeeperId: number,
    name: string,
    jerseyNumber: string
  ) => {
    await db.goalkeepers.update(goalkeeperId, {
      name,
      jerseyNumber,
    });

    const updateGoalkeeperRecord = (goalkeeper: Goalkeeper) =>
      goalkeeper.id === goalkeeperId
        ? { ...goalkeeper, name, jerseyNumber }
        : goalkeeper;

    setGoalkeepers((current) => current.map(updateGoalkeeperRecord));

    setSelectedGoalkeeperState((current) =>
      current ? updateGoalkeeperRecord(current) : null
    );
  };

  // Archive a goalkeeper while preserving match history.
  const archiveGoalkeeper = async (goalkeeperId: number) => {
    if (isRunning) {
      throw new Error("Pause the match timer before deleting a goalkeeper.");
    }

    await db.transaction(
      "rw",
      db.goalkeepers,
      async () => {
        const goalkeeper = await db.goalkeepers.get(goalkeeperId);

        if (!goalkeeper) {
          throw new Error("This goalkeeper could not be found.");
        }

        await db.goalkeepers.update(goalkeeperId, {
          archivedAt: Date.now(),
        });
      }
    );

    if (goalkeeperId === selectedGoalkeeper?.id) {
      eventsRequestId.current += 1;
      setEvents([]);
    }

    const remainingGoalkeepers = activeMatch?.id
      ? await db.goalkeepers
          .where("matchId")
          .equals(activeMatch.id)
          .and((goalkeeper) => goalkeeper.archivedAt === undefined)
          .toArray()
      : [];

    setGoalkeepers(remainingGoalkeepers);

    if (goalkeeperId === selectedGoalkeeper?.id) {
      setSelectedGoalkeeper(remainingGoalkeepers[0] ?? null);
    }
  };

  // Delete a match and all related data.
  const deleteMatch = async (matchId: number) => {
    if (isRunning) {
      throw new Error("Pause the match timer before deleting a match.");
    }

    await db.transaction(
      "rw",
      db.matches,
      db.goalkeepers,
      db.events,
      async () => {
        const match = await db.matches.get(matchId);

        if (!match) {
          throw new Error("This match could not be found.");
        }

        await db.events.where("matchId").equals(matchId).delete();

        await db.goalkeepers
          .where("matchId")
          .equals(matchId)
          .delete();

        await db.matches.delete(matchId);
      }
    );

    if (activeMatch?.id === matchId) {
      eventsRequestId.current += 1;

      setActiveMatchState(null);
      setGoalkeepers([]);
      setSelectedGoalkeeperState(null);
      setEvents([]);
    }
  };

  // Delete all matches and related data.
  const deleteAllMatches = async () => {
    if (isRunning) {
      throw new Error("Pause the match timer before deleting all history.");
    }

    await db.transaction(
      "rw",
      db.matches,
      db.goalkeepers,
      db.events,
      async () => {
        await db.events.clear();
        await db.goalkeepers.clear();
        await db.matches.clear();
      }
    );

    eventsRequestId.current += 1;

    setActiveMatchState(null);
    setGoalkeepers([]);
    setSelectedGoalkeeperState(null);
    setEvents([]);
  };

  // Validate optional shot-location coordinates.
  const validateLocation = (
    location: ShotLocation | undefined,
    fieldName: string
  ) => {
    if (location === undefined) return;

    if (
      !Number.isFinite(location.x) ||
      !Number.isFinite(location.y) ||
      location.x < 0 ||
      location.x > 1 ||
      location.y < 0 ||
      location.y > 1
    ) {
      throw new Error(`${fieldName} coordinates are invalid.`);
    }
  };


  // Record events using separate goalkeeper and attacking-player scores.
  const recordEvent = async (
    shotType: ShotType,
    action: ScoutingAction,
    locations?: {
      shotOrigin?: ShotLocation;
      goalTarget?: ShotLocation;
    },
    difficulty?: ShotDifficulty
  ) => {
    if (!activeMatch?.id || !selectedGoalkeeper?.id) {
      throw new Error(
        "Select a match and goalkeeper before recording events."
      );
    }

    validateLocation(locations?.shotOrigin, "Shot origin");
    validateLocation(locations?.goalTarget, "Goal target");

    const currentTime = Math.min(
      getCurrentTime(),
      periodDuration
    );

    // Normal defensive shots and Fastbreak Goalkeeper Saves
    // are both included in difficulty analysis.
    const isDefensiveShot = DEFENSIVE_SHOT_TYPES.includes(shotType);

    const isFastbreakGoalkeeperSave =
      shotType === "Fastbreak Pass" &&
      action === "Goalkeeper Saves";

    const savedDifficulty =
      isDefensiveShot || isFastbreakGoalkeeperSave
        ? difficulty ?? "Medium"
        : undefined;

    const goalkeeperPoints = calculatePoints(shotType, action);
    const attackingPlayerPoints = calculatePlayerPoints(shotType, action);

    const event: ScoutingEvent = {
      matchId: activeMatch.id,
      goalkeeperId: selectedGoalkeeper.id,
      time: Math.floor(currentTime),
      period: currentPeriod,
      shotType,
      action,
      points: goalkeeperPoints,
      playerPoints: attackingPlayerPoints,
      createdAt: Date.now(),

      ...(savedDifficulty
        ? { difficulty: savedDifficulty }
        : {}),

      ...(locations?.shotOrigin
        ? {
            shotOrigin: {
              x: locations.shotOrigin.x,
              y: locations.shotOrigin.y,
            },
          }
        : {}),

      ...(locations?.goalTarget
        ? {
            goalTarget: {
              x: locations.goalTarget.x,
              y: locations.goalTarget.y,
            },
          }
        : {}),
    };

    await db.events.add(event);
    await loadEvents();
  };


  // Undo the latest event for the selected goalkeeper.
  const undoLastEvent = async () => {
    const lastEvent = events[events.length - 1];

    if (lastEvent?.id === undefined) return;

    await db.events.delete(lastEvent.id);
    await loadEvents();
  };

  // Calculate goalkeeper statistics only.
  const totalPoints = events.reduce(
    (total, event) => total + event.points,
    0
  );

  const positiveEvents = events.filter(
    (event) => event.points > 0
  ).length;

  const negativeEvents = events.filter(
    (event) => event.points < 0
  ).length;

  const value: ScoutingContextValue = {
    activeMatch,
    setActiveMatch,
    selectMatch,
    createMatch,
    deleteMatch,
    deleteAllMatches,

    goalkeepers,
    selectedGoalkeeper,
    setSelectedGoalkeeper,
    addGoalkeeper,
    updateGoalkeeper,
    archiveGoalkeeper,

    events,
    elapsedTime,
    currentPeriod,
    isRunning,
    totalPoints,
    positiveEvents,
    negativeEvents,

    startMatch,
    startNextPeriod,
    returnToPreviousPeriod,
    pauseMatch,
    resetTimer,

    recordEvent,
    undoLastEvent,
  };

  return (
    <ScoutingContext.Provider value={value}>
      {children}
    </ScoutingContext.Provider>
  );
}
