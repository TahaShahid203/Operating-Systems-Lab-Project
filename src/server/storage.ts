import { users, levels, userProgress, codeSubmissions, type User, type InsertUser, type Level, type UserProgress, type CodeSubmission, type InsertCodeSubmission } from '../shared/schema.js';
import { db } from './db.js';
import { eq, and } from 'drizzle-orm';

export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(insertUser: InsertUser): Promise<User>;

  // Level management
  getLevels(): Promise<Level[]>;
  getLevel(id: string): Promise<Level | undefined>;

  // Progress tracking
  getUserProgress(userId: number): Promise<UserProgress[]>;
  getUserProgressForLevel(userId: number, levelId: string): Promise<UserProgress | undefined>;
  createOrUpdateProgress(userId: number, levelId: string, data: Partial<UserProgress>): Promise<UserProgress>;

  // Code submissions
  submitCode(userId: number, levelId: string, data: InsertCodeSubmission): Promise<CodeSubmission>;
  getUserSubmissions(userId: number, levelId?: string): Promise<CodeSubmission[]>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async getLevels(): Promise<Level[]> {
    return await db.select().from(levels);
  }

  async getLevel(id: string): Promise<Level | undefined> {
    const [level] = await db.select().from(levels).where(eq(levels.id, id));
    return level || undefined;
  }

  async getUserProgress(userId: number): Promise<UserProgress[]> {
    return await db.select().from(userProgress).where(eq(userProgress.userId, userId));
  }

  async getUserProgressForLevel(userId: number, levelId: string): Promise<UserProgress | undefined> {
    const [progress] = await db
      .select()
      .from(userProgress)
      .where(and(eq(userProgress.userId, userId), eq(userProgress.levelId, levelId)));
    return progress || undefined;
  }

  async createOrUpdateProgress(userId: number, levelId: string, data: Partial<UserProgress>): Promise<UserProgress> {
    const existing = await this.getUserProgressForLevel(userId, levelId);
    
    if (existing) {
      const [updated] = await db
        .update(userProgress)
        .set({ ...data, updatedAt: new Date() })
        .where(and(eq(userProgress.userId, userId), eq(userProgress.levelId, levelId)))
        .returning();
      return updated;
    } else {
      const [created] = await db
        .insert(userProgress)
        .values({
          userId,
          levelId,
          isCompleted: false,
          codeSubmitted: '',
          ...data
        })
        .returning();
      return created;
    }
  }

  async submitCode(userId: number, levelId: string, data: InsertCodeSubmission): Promise<CodeSubmission> {
    const [submission] = await db
      .insert(codeSubmissions)
      .values({
        userId,
        levelId,
        ...data
      })
      .returning();
    return submission;
  }

  async getUserSubmissions(userId: number, levelId?: string): Promise<CodeSubmission[]> {
    const query = db.select().from(codeSubmissions).where(eq(codeSubmissions.userId, userId));
    
    if (levelId) {
      return await query.where(eq(codeSubmissions.levelId, levelId));
    }
    
    return await query;
  }
}

export const storage = new DatabaseStorage();