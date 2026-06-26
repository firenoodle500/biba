import { relations } from "drizzle-orm";
import {
  index,
  int,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

const id = () => int().notNull().primaryKey({ autoIncrement: true });
const createdAt = () =>
  int("created_at", { mode: "timestamp" }).$defaultFn(() => new Date());
const updatedAt = () =>
  int("updated_at", { mode: "timestamp" }).$onUpdateFn(() => new Date());
const userId = () =>
  int("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" });

export const users = sqliteTable(
  "users",
  {
    id: id(),
    name: text().notNull(),
    avatar: text().notNull(),
    role: text({ enum: ["Admin", "Editor", "Member"] })
      .notNull()
      .default("Member"),
    suspended: int({ mode: "boolean" }).notNull().default(false),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("users_name_idx").on(table.name)],
);

export const userRelations = relations(users, ({ many }) => ({
  sessions: many(sessions),
}));

export const sessions = sqliteTable(
  "sessions",
  {
    id: id(),
    hash: text().notNull().unique(),
    userId: userId(),
    lastVerifiedAt: int("last_verified_at", { mode: "timestamp" })
      .notNull()
      .$defaultFn(() => new Date()),
    createdAt: createdAt(),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)],
);

export const sessionRelations = relations(sessions, ({ one }) => ({
  user: one(users, {
    fields: [sessions.userId],
    references: [users.id],
  }),
}));

export const googleCreds = sqliteTable(
  "google_creds",
  {
    id: id(),
    userId: userId(),
    googleId: text("google_id").notNull().unique(),
  },
  (table) => [index("google_creds_user_id_idx").on(table.userId)],
);

export const apiCreds = sqliteTable(
  "api_creds",
  {
    id: id(),
    userId: userId(),
    hash: text().notNull().unique(),
  },
  (table) => [index("api_creds_user_id_idx").on(table.userId)],
);

export const terms = sqliteTable(
  "terms",
  {
    id: id(),
    lang: text({ enum: ["mm", "en", "ch"] }).notNull(),
    word: text().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [uniqueIndex("terms_lang_word_idx").on(table.lang, table.word)],
);

export const termRelations = relations(terms, ({ many }) => ({
  meanings: many(meanings),
}));

export const meanings = sqliteTable(
  "meanings",
  {
    id: id(),
    termId: int("term_id")
      .notNull()
      .references(() => terms.id, { onDelete: "cascade" }),
    lang: text({ enum: ["mm", "en", "ch"] }).notNull(),
    definition: text().notNull(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (table) => [index("meanings_term_id_idx").on(table.termId)],
);

export const meaningRelations = relations(meanings, ({ one }) => ({
  term: one(terms, {
    fields: [meanings.termId],
    references: [terms.id],
  }),
}));