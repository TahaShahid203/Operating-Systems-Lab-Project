import { pgTable, serial, text, integer, boolean, timestamp, varchar, jsonb } from 'drizzle-orm/pg-core';
import { createInsertSchema, createSelectSchema } from 'drizzle-zod';
import { z } from 'zod';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const levels = pgTable('levels', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  number: integer('number').notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull(),
  objectives: jsonb('objectives').$type<string[]>().notNull(),
  templateCode: text('template_code').notNull(),
  isUnlocked: boolean('is_unlocked').default(false),
  maxPoints: integer('max_points').default(100),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const userProgress = pgTable('user_progress', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: integer('user_id').references(() => users.id),
  levelId: varchar('level_id', { length: 36 }).references(() => levels.id),
  isCompleted: boolean('is_completed').default(false),
  codeSubmitted: text('code_submitted'),
  pointsEarned: integer('points_earned').default(0),
  timeSpent: integer('time_spent').default(0), // in minutes
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow()
});

export const codeSubmissions = pgTable('code_submissions', {
  id: varchar('id', { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID()),
  userId: integer('user_id').references(() => users.id),
  levelId: varchar('level_id', { length: 36 }).references(() => levels.id),
  exerciseNumber: integer('exercise_number').notNull(),
  code: text('code').notNull(),
  isCorrect: boolean('is_correct').default(false),
  feedback: text('feedback'),
  createdAt: timestamp('created_at').defaultNow()
});

// Zod schemas
export const insertUserSchema = createInsertSchema(users);
export const selectUserSchema = createSelectSchema(users);
export const insertLevelSchema = createInsertSchema(levels);
export const selectLevelSchema = createSelectSchema(levels);
export const insertUserProgressSchema = createInsertSchema(userProgress);
export const selectUserProgressSchema = createSelectSchema(userProgress);
export const insertCodeSubmissionSchema = createInsertSchema(codeSubmissions);
export const selectCodeSubmissionSchema = createSelectSchema(codeSubmissions);

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Level = typeof levels.$inferSelect;
export type InsertLevel = typeof levels.$inferInsert;
export type UserProgress = typeof userProgress.$inferSelect;
export type InsertUserProgress = typeof userProgress.$inferInsert;
export type CodeSubmission = typeof codeSubmissions.$inferSelect;
export type InsertCodeSubmission = typeof codeSubmissions.$inferInsert;

// Exercise type for client
export interface Exercise {
  id: number;
  title: string;
  description: string;
  objective: string;
  templateCode: string;
  solutionCode?: string;
}