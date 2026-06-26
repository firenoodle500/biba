import { drizzle } from "drizzle-orm/d1";
import * as schema from './schema'

export const createDB = (d1Database: D1Database) => drizzle(d1Database, { schema })
export type DB = ReturnType<typeof createDB>

export { schema }