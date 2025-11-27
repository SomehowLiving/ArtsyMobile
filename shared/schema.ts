import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const roomSessions = pgTable("room_sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  socketId: varchar("socket_id").notNull().unique(),
  address: varchar("address").notNull(),
  nickname: varchar("nickname").notNull(),
  roomId: varchar("room_id").notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type RoomSession = typeof roomSessions.$inferSelect;
export type InsertRoomSession = typeof roomSessions.$inferInsert;
