import { pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const attendanceTable = pgTable("attendance_records", {
  id: text("id").primaryKey(),
  memberId: text("member_id").notNull(),
  date: text("date").notNull(),
  checkInTime: text("check_in_time").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DbAttendance = typeof attendanceTable.$inferSelect;
