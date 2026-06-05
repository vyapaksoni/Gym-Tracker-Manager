import { pgTable, text, real, timestamp, jsonb } from "drizzle-orm/pg-core";

export const membersTable = pgTable("members", {
  id: text("id").primaryKey(),
  fullName: text("full_name").notNull(),
  phone: text("phone").notNull().default(""),
  email: text("email").notNull().default(""),
  age: real("age").notNull().default(0),
  gender: text("gender").notNull().default("male"),
  height: real("height").notNull().default(0),
  weight: real("weight").notNull().default(0),
  membershipId: text("membership_id").notNull().default(""),
  joinDate: text("join_date").notNull().default(""),
  emergencyContact: text("emergency_contact").notNull().default(""),
  medicalNotes: text("medical_notes").notNull().default(""),
  planId: text("plan_id").notNull().default(""),
  subscriptionStart: text("subscription_start").notNull().default(""),
  subscriptionEnd: text("subscription_end").notNull().default(""),
  status: text("status").notNull().default("active"),
  goals: jsonb("goals").$type<unknown[]>().notNull().default([]),
  measurements: jsonb("measurements").$type<unknown[]>().notNull().default([]),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type DbMember = typeof membersTable.$inferSelect;
