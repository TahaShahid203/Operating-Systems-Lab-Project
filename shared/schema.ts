import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const levels = pgTable("levels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  number: integer("number").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  concept: text("concept").notNull(),
  objectives: jsonb("objectives").notNull().$type<string[]>(),
  exercises: jsonb("exercises").notNull().$type<Exercise[]>(),
  codeTemplate: text("code_template").notNull(),
  isUnlocked: boolean("is_unlocked").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const userProgress = pgTable("user_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  levelId: varchar("level_id").notNull().references(() => levels.id),
  isCompleted: boolean("is_completed").notNull().default(false),
  currentExercise: integer("current_exercise").notNull().default(0),
  completedExercises: jsonb("completed_exercises").notNull().$type<number[]>().default([]),
  code: text("code"),
  timeSpent: integer("time_spent").notNull().default(0), // in minutes
  lastAccessed: timestamp("last_accessed").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const codeSubmissions = pgTable("code_submissions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  levelId: varchar("level_id").notNull().references(() => levels.id),
  exerciseNumber: integer("exercise_number").notNull(),
  code: text("code").notNull(),
  output: text("output"),
  isCorrect: boolean("is_correct").notNull().default(false),
  compilationErrors: text("compilation_errors"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Type definitions for complex objects
export type Exercise = {
  number: number;
  title: string;
  description: string;
  expectedOutput?: string;
  testCases?: TestCase[];
};

export type TestCase = {
  input?: string;
  expectedOutput: string;
  description: string;
};

export type VisualizationData = {
  type: 'process-tree' | 'compilation-stages' | 'memory-layout' | 'scheduling' | 'pipes';
  data: any;
};

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertLevelSchema = createInsertSchema(levels).omit({
  id: true,
  createdAt: true,
});

export const insertUserProgressSchema = createInsertSchema(userProgress).omit({
  id: true,
  createdAt: true,
  lastAccessed: true,
});

export const insertCodeSubmissionSchema = createInsertSchema(codeSubmissions).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Level = typeof levels.$inferSelect;
export type InsertLevel = z.infer<typeof insertLevelSchema>;

export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = z.infer<typeof insertUserProgressSchema>;

export type CodeSubmission = typeof codeSubmissions.$inferSelect;
export type InsertCodeSubmission = z.infer<typeof insertCodeSubmissionSchema>;
