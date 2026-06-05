import { pgTable, text, real, timestamp } from "drizzle-orm/pg-core";

export const nutritionTable = pgTable("nutrition_logs", {
  id: text("id").primaryKey(),
  memberId: text("member_id").notNull(),
  date: text("date").notNull(),
  calories: real("calories").notNull().default(0),
  protein: real("protein").notNull().default(0),
  carbs: real("carbs").notNull().default(0),
  fats: real("fats").notNull().default(0),
  water: real("water").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DbNutrition = typeof nutritionTable.$inferSelect;
