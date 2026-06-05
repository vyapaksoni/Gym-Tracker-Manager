import { pgTable, text, real, jsonb, timestamp } from "drizzle-orm/pg-core";

export const challengesTable = pgTable("challenges", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  type: text("type").notNull().default("custom"),
  target: real("target").notNull().default(0),
  unit: text("unit").notNull().default(""),
  reward: text("reward").notNull().default(""),
  startDate: text("start_date").notNull().default(""),
  endDate: text("end_date").notNull().default(""),
  participants: jsonb("participants").$type<unknown[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DbChallenge = typeof challengesTable.$inferSelect;
