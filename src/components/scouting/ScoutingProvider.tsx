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
} from "../../types/scouting";

import { calculatePoints } from "../../utils/scoring";

import {
  ScoutingContext,
  type ScoutingContextValue,
} from "./ScoutingContext";

const HALF_DURATION = 30 * 60;

export function ScoutingProvider({ children }: PropsWithChildren) {
  // Match and goalkeeper selection
  const [activeMatch, setActiveMatchState] = useState<Match | null>(null);
  const [goalkeepers, setGoalkeepers] = useState<Goalkeeper[]>([]);
  const [selectedGoalkeeper, setSelectedGoalkeeper] =
    useState<Goalkeeper | null>(null);

  // Scouting data
  const [events, setEvents] = useState<ScoutingEvent[]>([]);

  // Timer
  const [elapsedTime, setElapsedTime] = useState(0);
  const [currentHalf, setCurrentHalf] = useState<1 | 2>(1);
  const [isRunning, setIsRunning] = useState(false);

  const startTimestamp = useRef<number | null>(null);
  const baseElapsedTime = useRef(0);

  // Separate timer values for each half.
  const halfElapsed = useRef<Record<1 | 2, number>>({
    1: 0,
    2: 0,
  });

  const eventsRequestId = useRef(0);

  // Load the most recently created match on startup.
  useEffect(() => {
    let isMounted = true;

    const loadMatches = async () => {
      const latestMatch = await db.matches
        .orderBy("createdAt")
        .reverse()
        .first();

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

    setSelectedGoalkeeper(null);
    setGoalkeepers([]);
    setEvents([]);

    const loadGoalkeepers = async () => {
      if (!activeMatch?.id) return;

      const savedGoalkeepers = await db.goalkeepers
        .where("matchId")
        .equals(activeMatch.id)
        .toArray();

      if (!isMounted) return;

      setGoalkeepers(savedGoalkeepers);
      setSelectedGoalkeeper(savedGoalkeepers[0] ?? null);
    };

    void loadGoalkeepers();

    return () => {
      isMounted = false;
    };
  }, [activeMatch?.id]);

  // Reset both halves when changing matches.
  useEffect(() => {
    setIsRunning(false);

    startTimestamp.current = null;
    baseElapsedTime.current = 0;

    halfElapsed.current = {
      1: 0,
      2: 0,
    };

    setElapsedTime(0);
    setCurrentHalf(1);
  }, [activeMatch?.id]);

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

  // Update timer and automatically stop at 30 minutes.
  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      const currentTime = getCurrentTime();

      if (currentTime >= HALF_DURATION) {
        halfElapsed.current[currentHalf] = HALF_DURATION;

        baseElapsedTime.current = HALF_DURATION;
        startTimestamp.current = null;

        setElapsedTime(HALF_DURATION);
        setIsRunning(false);

        return;
      }

      halfElapsed.current[currentHalf] = currentTime;
      setElapsedTime(currentTime);
    }, 250);

    return () => window.clearInterval(interval);
  }, [isRunning, getCurrentTime, currentHalf]);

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

    setActiveMatchState(savedMatch);
  };

  // Keep direct match changes safe too.
  const setActiveMatch = (match: Match | null) => {
    if (isRunning) return;
    setActiveMatchState(match);
  };

  // Start or resume the current half.
  const startMatch = () => {
    if (
      isRunning ||
      !activeMatch?.id ||
      !selectedGoalkeeper?.id ||
      elapsedTime >= HALF_DURATION
    ) {
      return;
    }

    baseElapsedTime.current = elapsedTime;
    startTimestamp.current = Date.now();

    setIsRunning(true);
  };

  // Start the second half at ANY time.
  const startSecondHalf = () => {
    if (
      isRunning ||
      currentHalf === 2 ||
      !activeMatch?.id ||
      !selectedGoalkeeper?.id
    ) {
      return;
    }

    // Preserve first-half time.
    halfElapsed.current[1] = Math.min(
      elapsedTime,
      HALF_DURATION
    );

    // Restore second-half time.
    const secondHalfTime = halfElapsed.current[2];

    setCurrentHalf(2);
    setElapsedTime(secondHalfTime);

    baseElapsedTime.current = secondHalfTime;
    startTimestamp.current = null;

    // Switch to the second half paused.
    setIsRunning(false);
  };

  // Return to the first half.
  const returnToFirstHalf = () => {
    const currentTime = Math.min(
      isRunning ? getCurrentTime() : elapsedTime,
      HALF_DURATION
    );

    halfElapsed.current[currentHalf] = currentTime;

    startTimestamp.current = null;
    baseElapsedTime.current = halfElapsed.current[1];

    setIsRunning(false);
    setCurrentHalf(1);
    setElapsedTime(halfElapsed.current[1]);
  };

  // Pause the current half.
  const pauseMatch = () => {
    if (!isRunning) return;

    const currentTime = Math.min(
      getCurrentTime(),
      HALF_DURATION
    );

    halfElapsed.current[currentHalf] = currentTime;

    baseElapsedTime.current = currentTime;
    startTimestamp.current = null;

    setElapsedTime(currentTime);
    setIsRunning(false);
  };

  // Reset only the current half.
  const resetTimer = () => {
    if (isRunning) return;

    halfElapsed.current[currentHalf] = 0;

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

    const matchToSave = {
      ...match,
      createdAt: Date.now(),
    };

    const id = await db.matches.add(matchToSave);
    const savedMatch: Match = { ...matchToSave, id };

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

  // Delete a goalkeeper and all their scouting events.
  const deleteGoalkeeper = async (goalkeeperId: number) => {
    if (isRunning) {
      throw new Error("Pause the match timer before deleting a goalkeeper.");
    }

    await db.transaction(
      "rw",
      db.goalkeepers,
      db.events,
      async () => {
        const goalkeeper = await db.goalkeepers.get(goalkeeperId);

        if (!goalkeeper) {
          throw new Error("This goalkeeper could not be found.");
        }

        await db.events
          .where("goalkeeperId")
          .equals(goalkeeperId)
          .delete();

        await db.goalkeepers.delete(goalkeeperId);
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
      setSelectedGoalkeeper(null);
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
    setSelectedGoalkeeper(null);
    setEvents([]);
  };

  // Record events even when the timer is stopped or has reached 30 minutes.
  const recordEvent = async (
    shotType: ShotType,
    action: ScoutingAction
  ) => {
    if (!activeMatch?.id || !selectedGoalkeeper?.id) {
      throw new Error("Select a match and goalkeeper before recording events.");
    }

    const currentTime = Math.min(
      getCurrentTime(),
      HALF_DURATION
    );

    const event: ScoutingEvent = {
      matchId: activeMatch.id,
      goalkeeperId: selectedGoalkeeper.id,
      time: Math.floor(currentTime),
      half: currentHalf,
      shotType,
      action,
      points: calculatePoints(shotType, action),
      createdAt: Date.now(),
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

  // Calculate statistics.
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
    deleteGoalkeeper,

    events,
    elapsedTime,
    currentHalf,
    isRunning,
    totalPoints,
    positiveEvents,
    negativeEvents,

    startMatch,
    startSecondHalf,
    returnToFirstHalf,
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