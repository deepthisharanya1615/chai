import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Role Middleware
  const requireRole = (roles: string[]) => async (req: any, res: any, next: any) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const userRole = await storage.getUserRole(req.user.claims.sub);
      // Default to viewer if no role set
      const role = userRole?.role || 'viewer';
      if (roles.includes(role) || role === 'admin') {
          return next();
      }
      return res.status(403).json({ message: "Forbidden" });
  };

  // --- CMS Routes ---

  // Me
  app.get('/api/cms/me/role', isAuthenticated, async (req: any, res) => {
      const userRole = await storage.getUserRole(req.user.claims.sub);
      res.json({ role: userRole?.role || 'viewer' });
  });

  // Programs
  app.get(api.cms.programs.list.path, isAuthenticated, async (req, res) => {
    const filters = {
        status: req.query.status as string,
        language: req.query.language as string
    };
    const programs = await storage.getPrograms(filters);
    res.json(programs);
  });

  app.get(api.cms.programs.get.path, isAuthenticated, async (req, res) => {
    const program = await storage.getProgram(req.params.id);
    if (!program) return res.status(404).json({ message: "Not found" });
    
    // Enrich with assets and terms/lessons?
    const terms = await storage.getTerms(program.id);
    const assets = await storage.getProgramAssets(program.id);
    // Combine for full view
    res.json({ ...program, terms, assets }); 
  });

  app.post(api.cms.programs.create.path, requireRole(['editor']), async (req, res) => {
    try {
        const input = api.cms.programs.create.input.parse(req.body);
        const program = await storage.createProgram(input);
        res.status(201).json(program);
    } catch (e) {
        res.status(400).json({ message: "Validation error" });
    }
  });

  app.patch(api.cms.programs.update.path, requireRole(['editor']), async (req, res) => {
      try {
        const input = api.cms.programs.update.input.parse(req.body);
        const program = await storage.updateProgram(req.params.id, input);
        res.json(program);
      } catch (e) {
          res.status(400).json({ message: "Validation error" });
      }
  });

  // Assets
  app.post(api.cms.assets.program.upsert.path, requireRole(['editor']), async (req, res) => {
      const input = api.cms.assets.program.upsert.input.parse(req.body);
      const asset = await storage.upsertProgramAsset(input);
      res.json(asset);
  });
  
  app.post(api.cms.assets.lesson.upsert.path, requireRole(['editor']), async (req, res) => {
      const input = api.cms.assets.lesson.upsert.input.parse(req.body);
      const asset = await storage.upsertLessonAsset(input);
      res.json(asset);
  });

  // Terms & Lessons
  app.post(api.cms.terms.create.path, requireRole(['editor']), async (req, res) => {
      const input = api.cms.terms.create.input.parse(req.body);
      const term = await storage.createTerm(input);
      res.status(201).json(term);
  });

  app.post(api.cms.lessons.create.path, requireRole(['editor']), async (req, res) => {
      const input = api.cms.lessons.create.input.parse(req.body);
      const lesson = await storage.createLesson(input);
      res.status(201).json(lesson);
  });
  
  app.patch(api.cms.lessons.update.path, requireRole(['editor']), async (req, res) => {
      const input = api.cms.lessons.update.input.parse(req.body);
      const lesson = await storage.updateLesson(req.params.id, input);
      res.json(lesson);
  });

  app.post(api.cms.lessons.publish.path, requireRole(['editor']), async (req, res) => {
      // Manual publish
      const lesson = await storage.updateLesson(req.params.id, { 
          status: 'published',
          publishedAt: new Date()
      });
      // Check program status trigger (could duplicate worker logic here or extract it)
      const term = (await storage.getTerms(lesson.termId as any)).find(t => t.id === lesson.termId) || await storage.getTerms((await storage.getLesson(lesson.id))!.termId as any).then(ts => ts.find(t => t.id === lesson.termId));
      // ... simplified for now
      res.json(lesson);
  });


  // --- Catalog Routes ---
  app.get(api.catalog.programs.list.path, async (req, res) => {
      const data = await storage.getPublishedPrograms(req.query);
      res.json(data);
  });

  app.get(api.catalog.programs.get.path, async (req, res) => {
      const data = await storage.getPublishedProgramDetails(req.params.id);
      if (!data) return res.status(404).json({ message: "Not found" });
      res.json(data);
  });

  app.get(api.catalog.lessons.get.path, async (req, res) => {
      const data = await storage.getPublishedLesson(req.params.id);
      if (!data) return res.status(404).json({ message: "Not found" });
      res.json(data);
  });

  // --- Seed Data Helper Endpoint (Dev) ---
  app.post('/api/seed', async (req, res) => {
      // Basic check to prevent abuse
      const count = (await storage.getTopics()).length;
      if (count > 0) return res.json({ message: "Already seeded" });

      // Create Admin Role for current user if logged in? 
      // Or just create seed data.
      await storage.createTopic("Math");
      await storage.createTopic("Science");
      
      const prog = await storage.createProgram({
          title: "Math 101",
          description: "Intro to Math",
          languagePrimary: "en",
          languagesAvailable: ["en"],
          status: "draft"
      });
      
      const term = await storage.createTerm({
          programId: prog.id,
          termNumber: 1,
          title: "Term 1"
      });
      
      await storage.createLesson({
          termId: term.id,
          lessonNumber: 1,
          title: "Addition",
          contentType: "article",
          contentLanguagePrimary: "en",
          contentLanguagesAvailable: ["en"],
          status: "draft"
      });

      res.json({ message: "Seeded" });
  });

  // --- Worker / Cron ---
  // Run every minute
  setInterval(async () => {
      try {
          await storage.publishScheduledLessons();
      } catch (e) {
          console.error("Worker error:", e);
      }
  }, 60 * 1000);

  return httpServer;
}
