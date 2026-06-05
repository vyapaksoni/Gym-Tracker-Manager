import { pgTable, text, real, jsonb, timestamp } from "drizzle-orm/pg-core";

export const plansTable = pgTable("subscription_plans", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  duration: real("duration").notNull().default(30),
  price: real("price").notNull().default(0),
  benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DbPlan = typeof plansTable.$inferSelect;
