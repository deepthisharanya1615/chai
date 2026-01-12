export * from "./models/auth";
import { pgTable, text, serial, integer, boolean, timestamp, uuid, unique, index, primaryKey } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const PROGRAM_STATUS = ["draft", "published", "archived"] as const;
export const LESSON_STATUS = ["draft", "scheduled", "published", "archived"] as const;
export const CONTENT_TYPE = ["video", "article"] as const;
export const ASSET_VARIANT = ["portrait", "landscape", "square", "banner"] as const;
export const ASSET_TYPE = ["poster", "thumbnail", "subtitle"] as const;
export const USER_ROLES = ["admin", "editor", "viewer"] as const;

export const programs = pgTable("programs", {
  id: uuid("id").defaultRandom().primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  languagePrimary: text("language_primary").notNull(), // e.g., 'en'
  languagesAvailable: text("languages_available").array().notNull(), // e.g., ['en', 'es']
  status: text("status", { enum: PROGRAM_STATUS }).notNull().default("draft"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (t) => [
  index("idx_program_status_lang").on(t.status, t.languagePrimary, t.publishedAt)
]);

export const topics = pgTable("topics", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
});

export const programTopics = pgTable("program_topics", {
  programId: uuid("program_id").notNull().references(() => programs.id),
  topicId: integer("topic_id").notNull().references(() => topics.id),
}, (t) => [
  primaryKey({ columns: [t.programId, t.topicId] })
]);

export const terms = pgTable("terms", {
  id: uuid("id").defaultRandom().primaryKey(),
  programId: uuid("program_id").notNull().references(() => programs.id),
  termNumber: integer("term_number").notNull(),
  title: text("title"),
  createdAt: timestamp("created_at").defaultNow(),
}, (t) => [
  unique("unique_program_term").on(t.programId, t.termNumber)
]);

export const lessons = pgTable("lessons", {
  id: uuid("id").defaultRandom().primaryKey(),
  termId: uuid("term_id").notNull().references(() => terms.id),
  lessonNumber: integer("lesson_number").notNull(),
  title: text("title").notNull(),
  contentType: text("content_type", { enum: CONTENT_TYPE }).notNull(),
  durationMs: integer("duration_ms").default(0),
  isPaid: boolean("is_paid").default(false),
  contentLanguagePrimary: text("content_language_primary").notNull(),
  contentLanguagesAvailable: text("content_languages_available").array().notNull(),
  contentUrlsByLanguage: text("content_urls_by_language").default("{}").notNull(), // JSON stringified map
  subtitleLanguages: text("subtitle_languages").array(),
  subtitleUrlsByLanguage: text("subtitle_urls_by_language").default("{}"), // JSON stringified map
  status: text("status", { enum: LESSON_STATUS }).notNull().default("draft"),
  publishAt: timestamp("publish_at"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (t) => [
  unique("unique_term_lesson").on(t.termId, t.lessonNumber),
  index("idx_lesson_status_publish").on(t.status, t.publishAt),
  index("idx_lesson_term_number").on(t.termId, t.lessonNumber)
]);

export const programAssets = pgTable("program_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  programId: uuid("program_id").notNull().references(() => programs.id),
  language: text("language").notNull(),
  variant: text("variant", { enum: ASSET_VARIANT }).notNull(),
  assetType: text("asset_type", { enum: ["poster"] }).notNull().default("poster"),
  url: text("url").notNull(),
}, (t) => [
  unique("unique_program_asset").on(t.programId, t.language, t.variant, t.assetType)
]);

export const lessonAssets = pgTable("lesson_assets", {
  id: uuid("id").defaultRandom().primaryKey(),
  lessonId: uuid("lesson_id").notNull().references(() => lessons.id),
  language: text("language").notNull(),
  variant: text("variant", { enum: ASSET_VARIANT }).notNull(),
  assetType: text("asset_type", { enum: ["thumbnail", "subtitle"] }).notNull(),
  url: text("url").notNull(),
}, (t) => [
  unique("unique_lesson_asset").on(t.lessonId, t.language, t.variant, t.assetType)
]);

// Extended User Roles (adding to auth user if possible, or we just rely on logic. 
// For now, let's assume we can add a table or just hardcode admins for the seed/MVP.
// The assignment says "Roles: Admin, Editor, Viewer". 
// I'll add a user_roles table to link with auth.users)

export const userRoles = pgTable("user_roles", {
  userId: text("user_id").primaryKey(), // ID from auth.users (which is a string)
  role: text("role", { enum: USER_ROLES }).notNull().default("viewer"),
});

// Relations
export const programRelations = relations(programs, ({ many }) => ({
  topics: many(programTopics),
  terms: many(terms),
  assets: many(programAssets),
}));

export const termRelations = relations(terms, ({ one, many }) => ({
  program: one(programs, { fields: [terms.programId], references: [programs.id] }),
  lessons: many(lessons),
}));

export const lessonRelations = relations(lessons, ({ one, many }) => ({
  term: one(terms, { fields: [lessons.termId], references: [terms.id] }),
  assets: many(lessonAssets),
}));

export const programTopicRelations = relations(programTopics, ({ one }) => ({
  program: one(programs, { fields: [programTopics.programId], references: [programs.id] }),
  topic: one(topics, { fields: [programTopics.topicId], references: [topics.id] }),
}));

// Schemas
export const insertProgramSchema = createInsertSchema(programs).omit({ id: true, createdAt: true, updatedAt: true });
export const insertTopicSchema = createInsertSchema(topics).omit({ id: true });
export const insertTermSchema = createInsertSchema(terms).omit({ id: true, createdAt: true });
export const insertLessonSchema = createInsertSchema(lessons).omit({ id: true, createdAt: true, updatedAt: true, publishedAt: true }); // publishedAt handled by worker or explicit publish action
export const insertProgramAssetSchema = createInsertSchema(programAssets).omit({ id: true });
export const insertLessonAssetSchema = createInsertSchema(lessonAssets).omit({ id: true });
export const insertUserRoleSchema = createInsertSchema(userRoles);

// Types
export type Program = typeof programs.$inferSelect;
export type Topic = typeof topics.$inferSelect;
export type Term = typeof terms.$inferSelect;
export type Lesson = typeof lessons.$inferSelect;
export type ProgramAsset = typeof programAssets.$inferSelect;
export type LessonAsset = typeof lessonAssets.$inferSelect;
export type UserRole = typeof userRoles.$inferSelect;
