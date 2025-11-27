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

export const scribbleDrawings = pgTable("scribble_drawings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  roomId: varchar("room_id").notNull(),
  creatorAddress: varchar("creator_address").notNull(),
  strokes: text("strokes").notNull(), // JSON array of stroke objects
  isCollaborative: integer("is_collaborative").notNull().default(0),
  collaborators: text("collaborators"), // JSON array of addresses
  savedAt: timestamp("saved_at").defaultNow().notNull(),
  ipfsHash: varchar("ipfs_hash"), // For NFT storage
  nftTransactionHash: varchar("nft_transaction_hash"), // For blockchain mint
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type RoomSession = typeof roomSessions.$inferSelect;
export type InsertRoomSession = typeof roomSessions.$inferInsert;
export type ScribbleDrawing = typeof scribbleDrawings.$inferSelect;
export type InsertScribbleDrawing = typeof scribbleDrawings.$inferInsert;
