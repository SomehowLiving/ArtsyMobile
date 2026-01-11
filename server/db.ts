import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "@shared/schema";
import dotenv from 'dotenv';
dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

export const db = drizzle(DATABASE_URL, { schema });
