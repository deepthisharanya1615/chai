import { z } from 'zod';
import { insertProgramSchema, insertTermSchema, insertLessonSchema, insertProgramAssetSchema, insertLessonAssetSchema, programs, terms, lessons, topics, programAssets, lessonAssets } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  // CMS Endpoints
  cms: {
    programs: {
      list: {
        method: 'GET' as const,
        path: '/api/cms/programs',
        responses: { 200: z.array(z.custom<any>()) }, // any for joined data flexibility
      },
      get: {
        method: 'GET' as const,
        path: '/api/cms/programs/:id',
        responses: { 200: z.custom<any>(), 404: errorSchemas.notFound },
      },
      create: {
        method: 'POST' as const,
        path: '/api/cms/programs',
        input: insertProgramSchema,
        responses: { 201: z.custom<any>(), 400: errorSchemas.validation },
      },
      update: {
        method: 'PATCH' as const,
        path: '/api/cms/programs/:id',
        input: insertProgramSchema.partial(),
        responses: { 200: z.custom<any>(), 404: errorSchemas.notFound },
      },
    },
    terms: {
      create: {
        method: 'POST' as const,
        path: '/api/cms/terms',
        input: insertTermSchema,
        responses: { 201: z.custom<any>(), 400: errorSchemas.validation },
      },
    },
    lessons: {
      create: {
        method: 'POST' as const,
        path: '/api/cms/lessons',
        input: insertLessonSchema,
        responses: { 201: z.custom<any>(), 400: errorSchemas.validation },
      },
      update: {
        method: 'PATCH' as const,
        path: '/api/cms/lessons/:id',
        input: insertLessonSchema.partial(),
        responses: { 200: z.custom<any>(), 404: errorSchemas.notFound },
      },
      publish: {
        method: 'POST' as const,
        path: '/api/cms/lessons/:id/publish',
        input: z.object({}).optional(),
        responses: { 200: z.custom<any>(), 400: errorSchemas.validation },
      },
    },
    assets: {
      program: {
        upsert: {
          method: 'POST' as const,
          path: '/api/cms/assets/program',
          input: insertProgramAssetSchema,
          responses: { 200: z.custom<any>() },
        }
      },
      lesson: {
        upsert: {
          method: 'POST' as const,
          path: '/api/cms/assets/lesson',
          input: insertLessonAssetSchema,
          responses: { 200: z.custom<any>() },
        }
      }
    },
    topics: {
        list: {
            method: 'GET' as const,
            path: '/api/cms/topics',
            responses: { 200: z.array(z.custom<any>()) },
        },
        create: {
            method: 'POST' as const,
            path: '/api/cms/topics',
            input: z.object({ name: z.string() }),
            responses: { 201: z.custom<any>() }
        }
    },
    roles: {
        get: {
            method: 'GET' as const,
            path: '/api/cms/me/role',
            responses: { 200: z.object({ role: z.string() }) }
        }
    }
  },
  // Public Catalog Endpoints
  catalog: {
    programs: {
      list: {
        method: 'GET' as const,
        path: '/api/catalog/programs',
        input: z.object({
          language: z.string().optional(),
          topic: z.string().optional(),
          cursor: z.string().optional(),
          limit: z.coerce.number().optional()
        }).optional(),
        responses: { 200: z.custom<any>() },
      },
      get: {
        method: 'GET' as const,
        path: '/api/catalog/programs/:id',
        responses: { 200: z.custom<any>(), 404: errorSchemas.notFound },
      },
    },
    lessons: {
      get: {
        method: 'GET' as const,
        path: '/api/catalog/lessons/:id',
        responses: { 200: z.custom<any>(), 404: errorSchemas.notFound },
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
