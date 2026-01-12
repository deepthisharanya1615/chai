import { storage } from "./storage";
import { db } from "./db";

async function seed() {
  console.log("Seeding...");
  const existing = await storage.getTopics();
  if (existing.length > 0) {
      console.log("Already seeded");
      process.exit(0);
  }
  
  // Create Topics
  const math = await storage.createTopic("Math");
  const science = await storage.createTopic("Science");
  
  // Create Program 1 (Published)
  const prog1 = await storage.createProgram({
      title: "Algebra 101",
      description: "Basic Algebra for beginners",
      languagePrimary: "en",
      languagesAvailable: ["en", "es"],
      status: "published",
      publishedAt: new Date()
  });

  // Create Term
  const term1 = await storage.createTerm({
      programId: prog1.id,
      termNumber: 1,
      title: "Introduction"
  });

  // Create Lessons
  // Lesson 1: Published
  const l1 = await storage.createLesson({
      termId: term1.id,
      lessonNumber: 1,
      title: "Variables",
      contentType: "video",
      durationMs: 60000,
      contentLanguagePrimary: "en",
      contentLanguagesAvailable: ["en"],
      status: "published",
      publishedAt: new Date()
  });
  
  // Assets for L1
  await storage.upsertLessonAsset({
      lessonId: l1.id,
      language: "en",
      variant: "portrait",
      assetType: "thumbnail",
      url: "https://placehold.co/300x400?text=Variables+Portrait"
  });
  await storage.upsertLessonAsset({
      lessonId: l1.id,
      language: "en",
      variant: "landscape",
      assetType: "thumbnail",
      url: "https://placehold.co/400x300?text=Variables+Landscape"
  });

  // Lesson 2: Scheduled (in 1 minute)
  const l2 = await storage.createLesson({
      termId: term1.id,
      lessonNumber: 2,
      title: "Equations",
      contentType: "article",
      contentLanguagePrimary: "en",
      contentLanguagesAvailable: ["en"],
      status: "scheduled",
      publishAt: new Date(Date.now() + 60000) // 1 min from now
  });

  // Program 2 (Draft)
  const prog2 = await storage.createProgram({
      title: "Biology Basics",
      description: "Cells and stuff",
      languagePrimary: "en",
      languagesAvailable: ["en"],
      status: "draft"
  });
  
   const term2 = await storage.createTerm({
      programId: prog2.id,
      termNumber: 1,
      title: "Cells"
  });

  await storage.createLesson({
      termId: term2.id,
      lessonNumber: 1,
      title: "Mitosis",
      contentType: "video",
      durationMs: 120000,
      contentLanguagePrimary: "en",
      contentLanguagesAvailable: ["en"],
      status: "draft"
  });

  console.log("Seeding complete");
  process.exit(0);
}

seed().catch(e => {
    console.error(e);
    process.exit(1);
});
