import { useEffect, useState } from "react";

import { db } from "../db/database";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
} from "../types/scouting";

import {
  calculateStatistics,
  createComparisonChartData,
} from "../utils/comparisonStatistics";

const COMPARISON_SELECTION_KEY = "handball-scouting-match-comparison";

type ComparisonSelection = {
  matchAId: string;
  matchBId: string;
  keeperAId: string;
  keeperBId: string;
};

const emptySelection: ComparisonSelection = {
  matchAId: "",
  matchBId: "",
  keeperAId: "",
  keeperBId: "",
};

function loadComparisonSelection(): ComparisonSelection {
  try {
    const saved = localStorage.getItem(COMPARISON_SELECTION_KEY);

    if (!saved) {
      return { ...emptySelection };
    }

    const parsed = JSON.parse(saved) as Partial<ComparisonSelection>;

    return {
      matchAId:
        typeof parsed.matchAId === "string" ? parsed.matchAId : "",
      matchBId:
        typeof parsed.matchBId === "string" ? parsed.matchBId : "",
      keeperAId:
        typeof parsed.keeperAId === "string" ? parsed.keeperAId : "",
      keeperBId:
        typeof parsed.keeperBId === "string" ? parsed.keeperBId : "",
    };
  } catch {
    return { ...emptySelection };
  }
}

export function useMatchComparison() {
  const [initialSelection] = useState(loadComparisonSelection);

  const [matches, setMatches] = useState<Match[]>([]);

  const [matchAId, setMatchAId] = useState(initialSelection.matchAId);
  const [matchBId, setMatchBId] = useState(initialSelection.matchBId);

  const [goalkeepersA, setGoalkeepersA] = useState<Goalkeeper[]>([]);
  const [goalkeepersB, setGoalkeepersB] = useState<Goalkeeper[]>([]);

  const [keeperAId, setKeeperAId] = useState(initialSelection.keeperAId);
  const [keeperBId, setKeeperBId] = useState(initialSelection.keeperBId);

  const [eventsA, setEventsA] = useState<ScoutingEvent[]>([]);
  const [eventsB, setEventsB] = useState<ScoutingEvent[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Save current comparison selection.

  useEffect(() => {
    try {
      localStorage.setItem(
        COMPARISON_SELECTION_KEY,
        JSON.stringify({
          matchAId,
          matchBId,
          keeperAId,
          keeperBId,
        })
      );
    } catch (err) {
      console.error(
        "Could not save match comparison selection:",
        err
      );
    }
  }, [keeperAId, keeperBId, matchAId, matchBId]);

  // Handle Match A selection.

  const handleMatchAChange = (matchId: string) => {
    setMatchAId(matchId);
    setKeeperAId("");
  };

  // Handle Match B selection.

  const handleMatchBChange = (matchId: string) => {
    setMatchBId(matchId);
    setKeeperBId("");
  };

  // Load all saved matches.

  useEffect(() => {
    let cancelled = false;

    async function loadMatches() {
      try {
        setIsLoading(true);

        const savedMatches = await db.matches
          .orderBy("createdAt")
          .reverse()
          .toArray();

        if (cancelled) return;

        setMatches(savedMatches);

        const firstMatchId =
          savedMatches[0]?.id === undefined
            ? ""
            : String(savedMatches[0].id);

        const secondMatchId =
          savedMatches[1]?.id === undefined
            ? firstMatchId
            : String(savedMatches[1].id);

        if (
          !savedMatches.some(
            (match) => String(match.id) === initialSelection.matchAId
          )
        ) {
          setMatchAId(firstMatchId);
          setKeeperAId("");
        }

        if (
          !savedMatches.some(
            (match) => String(match.id) === initialSelection.matchBId
          )
        ) {
          setMatchBId(secondMatchId);
          setKeeperBId("");
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load saved matches.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    loadMatches();

    return () => {
      cancelled = true;
    };
  }, [initialSelection.matchAId, initialSelection.matchBId]);

  // Load goalkeepers for Match A.

  useEffect(() => {
    let cancelled = false;

    setGoalkeepersA([]);
    setEventsA([]);

    if (!matchAId) return;

    async function loadGoalkeepers() {
      try {
        const savedGoalkeepers = await db.goalkeepers
          .where("matchId")
          .equals(Number(matchAId))
          .toArray();

        if (cancelled) return;

        setGoalkeepersA(savedGoalkeepers);

        const savedSelection = loadComparisonSelection();

        const preferredKeeperId =
          savedSelection.matchAId === matchAId
            ? savedSelection.keeperAId
            : "";

        const selectedKeeper = savedGoalkeepers.find(
          (keeper) => String(keeper.id) === preferredKeeperId
        );

        const firstKeeper = savedGoalkeepers[0];
        const keeperId = selectedKeeper?.id ?? firstKeeper?.id;

        if (keeperId !== undefined) {
          setKeeperAId(String(keeperId));
        } else {
          setKeeperAId("");
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load Match A goalkeepers.");
        }
      }
    }

    loadGoalkeepers();

    return () => {
      cancelled = true;
    };
  }, [matchAId]);

  // Load goalkeepers for Match B.

  useEffect(() => {
    let cancelled = false;

    setGoalkeepersB([]);
    setEventsB([]);

    if (!matchBId) return;

    async function loadGoalkeepers() {
      try {
        const savedGoalkeepers = await db.goalkeepers
          .where("matchId")
          .equals(Number(matchBId))
          .toArray();

        if (cancelled) return;

        setGoalkeepersB(savedGoalkeepers);

        const savedSelection = loadComparisonSelection();

        const preferredKeeperId =
          savedSelection.matchBId === matchBId
            ? savedSelection.keeperBId
            : "";

        const selectedKeeper = savedGoalkeepers.find(
          (keeper) => String(keeper.id) === preferredKeeperId
        );

        const firstKeeper = savedGoalkeepers[0];
        const keeperId = selectedKeeper?.id ?? firstKeeper?.id;

        if (keeperId !== undefined) {
          setKeeperBId(String(keeperId));
        } else {
          setKeeperBId("");
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load Match B goalkeepers.");
        }
      }
    }

    loadGoalkeepers();

    return () => {
      cancelled = true;
    };
  }, [matchBId]);

  // Load scouting events for Match A goalkeeper.

  useEffect(() => {
    let cancelled = false;

    setEventsA([]);

    if (!matchAId || !keeperAId) return;

    async function loadEvents() {
      try {
        const savedEvents = await db.events
          .where("matchId")
          .equals(Number(matchAId))
          .and(
            (event) => event.goalkeeperId === Number(keeperAId)
          )
          .toArray();

        if (!cancelled) {
          setEventsA(savedEvents);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load Match A events.");
        }
      }
    }

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [matchAId, keeperAId]);

  // Load scouting events for Match B goalkeeper.

  useEffect(() => {
    let cancelled = false;

    setEventsB([]);

    if (!matchBId || !keeperBId) return;

    async function loadEvents() {
      try {
        const savedEvents = await db.events
          .where("matchId")
          .equals(Number(matchBId))
          .and(
            (event) => event.goalkeeperId === Number(keeperBId)
          )
          .toArray();

        if (!cancelled) {
          setEventsB(savedEvents);
        }
      } catch {
        if (!cancelled) {
          setError("Unable to load Match B events.");
        }
      }
    }

    loadEvents();

    return () => {
      cancelled = true;
    };
  }, [matchBId, keeperBId]);

  // Selected match and goalkeeper objects.

  const selectedMatchA = matches.find(
    (match) => String(match.id) === matchAId
  );

  const selectedMatchB = matches.find(
    (match) => String(match.id) === matchBId
  );

  const selectedKeeperA = goalkeepersA.find(
    (keeper) => String(keeper.id) === keeperAId
  );

  const selectedKeeperB = goalkeepersB.find(
    (keeper) => String(keeper.id) === keeperBId
  );

  const hasBothGoalkeepers = Boolean(
    selectedKeeperA && selectedKeeperB
  );

  // Calculate statistics and chart data.

  const statisticsA = calculateStatistics(eventsA);
  const statisticsB = calculateStatistics(eventsB);

  const chartData = createComparisonChartData(
    statisticsA,
    statisticsB
  );

  return {
    matches,

    matchAId,
    matchBId,
    handleMatchAChange,
    handleMatchBChange,

    goalkeepersA,
    goalkeepersB,

    keeperAId,
    keeperBId,
    setKeeperAId,
    setKeeperBId,

    eventsA,
    eventsB,

    isLoading,
    error,

    selectedMatchA,
    selectedMatchB,
    selectedKeeperA,
    selectedKeeperB,

    hasBothGoalkeepers,

    statisticsA,
    statisticsB,
    chartData,
  };
}