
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

  // Reset the timer when changing matches.
  useEffect(() => {
    setIsRunning(false);
    startTimestamp.current = null;
    baseElapsedTime.current = 0;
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

  // Update the timer every 250 milliseconds.
  useEffect(() => {
    if (!isRunning) return;

    const interval = window.setInterval(() => {
      setElapsedTime(getCurrentTime());
    }, 250);

    return () => window.clearInterval(interval);
  }, [isRunning, getCurrentTime]);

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

  // Start the current half.
  const startMatch = () => {
    if (isRunning || !activeMatch?.id || !selectedGoalkeeper?.id) return;

    baseElapsedTime.current = elapsedTime;
    startTimestamp.current = Date.now();

    setIsRunning(true);
  };

  // Start the second half.
  const startSecondHalf = () => {
    if (
      isRunning ||
      currentHalf === 2 ||
      !activeMatch?.id ||
      !selectedGoalkeeper?.id
    ) {
      return;
    }

    setCurrentHalf(2);
    setElapsedTime(0);

    baseElapsedTime.current = 0;
    startTimestamp.current = Date.now();

    setIsRunning(true);
  };

  // Pause the current half.
  const pauseMatch = () => {
    if (!isRunning) return;

    const currentTime = getCurrentTime();

    baseElapsedTime.current = currentTime;
    startTimestamp.current = null;

    setElapsedTime(currentTime);
    setIsRunning(false);
  };

  // Reset the current half's timer.
  const resetTimer = () => {
    if (isRunning) return;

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

    // Update the current match's goalkeeper list.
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

  // Delete a match and all its goalkeepers and scouting events.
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

    // Clear active state if the deleted match was selected.
    if (activeMatch?.id === matchId) {
      eventsRequestId.current += 1;

      setActiveMatchState(null);
      setGoalkeepers([]);
      setSelectedGoalkeeper(null);
      setEvents([]);
    }
  };

  // Delete all matches and all related scouting data.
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

  // Record an event for the selected goalkeeper.
  const recordEvent = async (
    shotType: ShotType,
    action: ScoutingAction
  ) => {
    if (!activeMatch?.id || !selectedGoalkeeper?.id) {
      throw new Error("Select a match and goalkeeper before recording events.");
    }

    const event: ScoutingEvent = {
      matchId: activeMatch.id,
      goalkeeperId: selectedGoalkeeper.id,
      time: Math.floor(getCurrentTime()),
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

  // Calculate statistics for the selected goalkeeper.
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
