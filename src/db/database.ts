
import Dexie, { type Table } from "dexie";

import type {
  Match,
  Goalkeeper,
  ScoutingEvent,
} from "../types/scouting";

class ScoutingDatabase extends Dexie {
  matches!: Table<Match, number>;
  goalkeepers!: Table<Goalkeeper, number>;
  events!: Table<ScoutingEvent, number>;

  constructor() {
    super("HandballScoutingERP");

    // Version 1: Original scouting events.
    this.version(1).stores({
      events: "++id, matchId, half, time, shotType",
    });

    // Version 2: Add matches and multiple goalkeepers.
    this.version(2)
      .stores({
        matches: "++id, matchDate",
        goalkeepers: "++id, matchId, name, jerseyNumber",
        events: "++id, matchId, goalkeeperId, half, time, shotType",
      })
      .upgrade(async (transaction) => {
        const eventsTable = transaction.table("events");
        const oldEvents = await eventsTable.toArray();

        if (oldEvents.length === 0) return;

        const matchesTable = transaction.table("matches");
        const goalkeepersTable = transaction.table("goalkeepers");

        const matchId = await matchesTable.add({
          matchName: "Previous Match",
          competition: "",
          matchDate: new Date().toISOString().slice(0, 10),
          homeTeam: "",
          awayTeam: "",
          venue: "",
          createdAt: Date.now(),
        });

        const goalkeeperId = await goalkeepersTable.add({
          matchId,
          name: "Unassigned Goalkeeper",
          jerseyNumber: "",
          createdAt: Date.now(),
        });

        await eventsTable.toCollection().modify((event) => {
          event.matchId = matchId;
          event.goalkeeperId = goalkeeperId;
        });
      });

    // Version 3: Add createdAt index to matches.
    this.version(3).stores({
      matches: "++id, matchDate, createdAt",
      goalkeepers: "++id, matchId, name, jerseyNumber",
      events: "++id, matchId, goalkeeperId, half, time, shotType",
    });

    // Version 4: Store event periods instead of limiting events to halves.
    this.version(4)
      .stores({
        matches: "++id, matchDate, createdAt",
        goalkeepers: "++id, matchId, name, jerseyNumber",
        events: "++id, matchId, goalkeeperId, period, time, shotType",
      })
      .upgrade(async (transaction) => {
        await transaction.table("events").toCollection().modify((event) => {
          event.period = event.half ?? 1;
          delete event.half;
        });
      });
  }
}

export const db = new ScoutingDatabase();
