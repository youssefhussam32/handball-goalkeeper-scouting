
import { useEffect, useState } from "react";
import { liveQuery } from "dexie";

import { db } from "../db/database";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
} from "../types/scouting";

interface DashboardHistoryData {
  matches: Match[];
  goalkeepers: Goalkeeper[];
  events: ScoutingEvent[];
}

interface UseDashboardHistoryResult {
  data: DashboardHistoryData;
  isLoading: boolean;
  error: string | null;
}

const initialData: DashboardHistoryData = {
  matches: [],
  goalkeepers: [],
  events: [],
};

export function useDashboardHistory(): UseDashboardHistoryResult {
  const [data, setData] = useState<DashboardHistoryData>(initialData);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const subscription = liveQuery(async () => {
      const [matches, goalkeepers, events] = await Promise.all([
        db.matches.toArray(),
        db.goalkeepers.toArray(),
        db.events.toArray(),
      ]);

      return {
        matches,
        goalkeepers,
        events,
      };
    }).subscribe({
      next: (result) => {
        setData(result);
        setIsLoading(false);
        setError(null);
      },
      error: (err) => {
        console.error("Dashboard history loading failed:", err);
        setError("Unable to load dashboard history.");
        setIsLoading(false);
      },
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    data,
    isLoading,
    error,
  };
}
