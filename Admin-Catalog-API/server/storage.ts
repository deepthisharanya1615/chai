import { db } from "./db";
import { 
  programs, topics, terms, lessons, programAssets, lessonAssets, programTopics, userRoles,
  type Program, type Topic, type Term, type Lesson, type ProgramAsset, type LessonAsset, type UserRole,
  type InsertProgram, type InsertTerm, type InsertLesson, type InsertProgramAsset, type InsertLessonAsset
} from "@shared/schema";
import { eq, and, desc, sql, inArray } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage";

export interface IStorage {
  // CMS
  getPrograms(filters?: { status?: string, language?: string }): Promise<Program[]>;
  getProgram(id: string): Promise<Program | undefined>;
  createProgram(program: any): Promise<Program>;
  updateProgram(id: string, updates: Partial<Program>): Promise<Program>;
  
  createTerm(term: any): Promise<Term>;
  getTerms(programId: string): Promise<Term[]>;
  
  getLessons(termId: string): Promise<Lesson[]>;
  getLesson(id: string): Promise<Lesson | undefined>;
  createLesson(lesson: any): Promise<Lesson>;
  updateLesson(id: string, updates: Partial<Lesson>): Promise<Lesson>;
  
  upsertProgramAsset(asset: any): Promise<ProgramAsset>;
  getProgramAssets(programId: string): Promise<ProgramAsset[]>;
  
  upsertLessonAsset(asset: any): Promise<LessonAsset>;
  getLessonAssets(lessonId: string): Promise<LessonAsset[]>;
  
  getTopics(): Promise<Topic[]>;
  createTopic(name: string): Promise<Topic>;
  
  getUserRole(userId: string): Promise<UserRole | undefined>;
  setUserRole(userId: string, role: string): Promise<UserRole>;

  // Catalog
  getPublishedPrograms(filters: { language?: string, topic?: string, limit?: number, cursor?: string }): Promise<any>;
  getPublishedProgramDetails(id: string): Promise<any>;
  getPublishedLesson(id: string): Promise<any>;

  // Worker
  publishScheduledLessons(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPrograms(filters?: { status?: string, language?: string }): Promise<Program[]> {
    let query = db.select().from(programs);
    const conditions = [];
    if (filters?.status) conditions.push(eq(programs.status, filters.status));
    if (filters?.language) conditions.push(eq(programs.languagePrimary, filters.language));
    
    if (conditions.length > 0) {
      // @ts-ignore
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(programs.updatedAt));
  }

  async getProgram(id: string): Promise<Program | undefined> {
    const [program] = await db.select().from(programs).where(eq(programs.id, id));
    return program;
  }

  async createProgram(data: any): Promise<Program> {
    const [program] = await db.insert(programs).values(data).returning();
    return program;
  }

  async updateProgram(id: string, updates: Partial<Program>): Promise<Program> {
    const [program] = await db.update(programs)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(programs.id, id))
      .returning();
    return program;
  }

  async createTerm(data: any): Promise<Term> {
    const [term] = await db.insert(terms).values(data).returning();
    return term;
  }

  async getTerms(programId: string): Promise<Term[]> {
    return await db.select().from(terms)
        .where(eq(terms.programId, programId))
        .orderBy(terms.termNumber);
  }

  async getLessons(termId: string): Promise<Lesson[]> {
    return await db.select().from(lessons)
        .where(eq(lessons.termId, termId))
        .orderBy(lessons.lessonNumber);
  }

  async getLesson(id: string): Promise<Lesson | undefined> {
    const [lesson] = await db.select().from(lessons).where(eq(lessons.id, id));
    return lesson;
  }

  async createLesson(data: any): Promise<Lesson> {
    const [lesson] = await db.insert(lessons).values(data).returning();
    return lesson;
  }

  async updateLesson(id: string, updates: Partial<Lesson>): Promise<Lesson> {
    const [lesson] = await db.update(lessons)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(lessons.id, id))
      .returning();
    return lesson;
  }

  async upsertProgramAsset(data: any): Promise<ProgramAsset> {
    // Unique constraint on (program_id, language, variant, asset_type)
    const [asset] = await db.insert(programAssets)
      .values(data)
      .onConflictDoUpdate({
        target: [programAssets.programId, programAssets.language, programAssets.variant, programAssets.assetType],
        set: { url: data.url }
      })
      .returning();
    return asset;
  }

  async getProgramAssets(programId: string): Promise<ProgramAsset[]> {
    return await db.select().from(programAssets).where(eq(programAssets.programId, programId));
  }

  async upsertLessonAsset(data: any): Promise<LessonAsset> {
    const [asset] = await db.insert(lessonAssets)
      .values(data)
      .onConflictDoUpdate({
        target: [lessonAssets.lessonId, lessonAssets.language, lessonAssets.variant, lessonAssets.assetType],
        set: { url: data.url }
      })
      .returning();
    return asset;
  }

  async getLessonAssets(lessonId: string): Promise<LessonAsset[]> {
    return await db.select().from(lessonAssets).where(eq(lessonAssets.lessonId, lessonId));
  }

  async getTopics(): Promise<Topic[]> {
    return await db.select().from(topics);
  }

  async createTopic(name: string): Promise<Topic> {
    const [topic] = await db.insert(topics).values({ name }).onConflictDoNothing().returning();
    if (!topic) {
        const [existing] = await db.select().from(topics).where(eq(topics.name, name));
        return existing;
    }
    return topic;
  }

  async getUserRole(userId: string): Promise<UserRole | undefined> {
    const [role] = await db.select().from(userRoles).where(eq(userRoles.userId, userId));
    return role;
  }
  
  async setUserRole(userId: string, role: string): Promise<UserRole> {
    const [r] = await db.insert(userRoles)
        .values({ userId, role })
        .onConflictDoUpdate({ target: userRoles.userId, set: { role } })
        .returning();
    return r;
  }

  // --- Catalog ---
  async getPublishedPrograms(filters: { language?: string, topic?: string, limit?: number, cursor?: string }): Promise<any> {
    // Basic implementation - focusing on "published" status
    // A program is published if status='published' (which happens when >=1 lesson is published)
    
    let query = db.select().from(programs)
        .where(eq(programs.status, 'published'))
        .orderBy(desc(programs.publishedAt))
        .limit(filters.limit || 20);
        
    // TODO: Implement cursor, topic filter (needs join), language filter
    return await query;
  }

  async getPublishedProgramDetails(id: string): Promise<any> {
    const program = await this.getProgram(id);
    if (!program || program.status !== 'published') return undefined;

    const termsList = await this.getTerms(program.id);
    const resultTerms = [];

    for (const term of termsList) {
        const lessonsList = await db.select().from(lessons)
            .where(and(eq(lessons.termId, term.id), eq(lessons.status, 'published')))
            .orderBy(lessons.lessonNumber);
            
        if (lessonsList.length > 0) {
            resultTerms.push({ ...term, lessons: lessonsList });
        }
    }

    const assets = await this.getProgramAssets(program.id);
    // Transform assets to map structure
    const assetsMap: any = { posters: {} };
    assets.forEach(a => {
        if (!assetsMap.posters[a.language]) assetsMap.posters[a.language] = {};
        assetsMap.posters[a.language][a.variant] = a.url;
    });

    return { ...program, terms: resultTerms, assets: assetsMap };
  }

  async getPublishedLesson(id: string): Promise<any> {
    const lesson = await this.getLesson(id);
    if (!lesson || lesson.status !== 'published') return undefined;
    
    const assets = await this.getLessonAssets(id);
    // Transform
    const assetsMap: any = { thumbnails: {}, subtitles: {} };
    assets.forEach(a => {
        if (a.assetType === 'thumbnail') {
             if (!assetsMap.thumbnails[a.language]) assetsMap.thumbnails[a.language] = {};
             assetsMap.thumbnails[a.language][a.variant] = a.url;
        }
    });

    return { ...lesson, assets: assetsMap };
  }

  // --- Worker ---
  async publishScheduledLessons(): Promise<void> {
     // Find scheduled lessons due for publishing
     const now = new Date();
     const dueLessons = await db.select().from(lessons)
        .where(and(eq(lessons.status, 'scheduled'), sql`${lessons.publishAt} <= ${now}`));
     
     for (const lesson of dueLessons) {
        await db.transaction(async (tx) => {
            // Update lesson
            await tx.update(lessons)
                .set({ status: 'published', publishedAt: now, updatedAt: now })
                .where(eq(lessons.id, lesson.id));
            
            // Check program status - if not published, publish it
            // Need to find program ID via term
            const [term] = await tx.select().from(terms).where(eq(terms.id, lesson.termId));
            if (term) {
                const [program] = await tx.select().from(programs).where(eq(programs.id, term.programId));
                if (program && program.status !== 'published') {
                    await tx.update(programs)
                        .set({ status: 'published', publishedAt: now, updatedAt: now })
                        .where(eq(programs.id, program.id));
                }
            }
        });
        console.log(`[Worker] Published lesson ${lesson.id}`);
     }
  }
}

export const storage = new DatabaseStorage();
