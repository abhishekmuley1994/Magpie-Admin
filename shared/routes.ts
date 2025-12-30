import { z } from 'zod';
import { insertPolicySchema, insertLlmConfigSchema, insertProjectSchema, policies, llm_configs, reviews, user_profiles, projects, llm_events } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  // Projects
  projects: {
    list: {
      method: 'GET' as const,
      path: '/api/projects',
      responses: {
        200: z.array(z.custom<typeof projects.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:id',
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects',
      input: insertProjectSchema,
      responses: {
        201: z.custom<typeof projects.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/projects/:id',
      input: insertProjectSchema.partial(),
      responses: {
        200: z.custom<typeof projects.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/projects/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },

  // Audit Logs
  auditLogs: {
    list: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/audit-logs',
      responses: {
        200: z.array(z.object({
          id: z.number(),
          userId: z.string(),
          action: z.string(),
          details: z.any().optional(),
          ipAddress: z.string().optional(),
          createdAt: z.date(),
        })),
      },
    },
  },

  // LLM Events (Observability)
  llmEvents: {
    list: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/llm-events',
      responses: {
        200: z.array(z.custom<typeof llm_events.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/llm-events/:id',
      responses: {
        200: z.custom<typeof llm_events.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },

  // Profiles (User Management)
  profiles: {
    me: {
      method: 'GET' as const,
      path: '/api/profiles/me',
      responses: {
        200: z.custom<typeof user_profiles.$inferSelect>(),
        404: z.null(),
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/profiles',
      responses: {
        200: z.array(z.custom<typeof user_profiles.$inferSelect>()),
      },
    },
    updateRole: {
      method: 'PATCH' as const,
      path: '/api/profiles/:userId/role',
      input: z.object({ role: z.enum(['super_admin', 'admin', 'reviewer', 'analyst', 'viewer']) }),
      responses: {
        200: z.custom<typeof user_profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },

  // Policies (project-scoped)
  policies: {
    list: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/policies',
      responses: {
        200: z.array(z.custom<typeof policies.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/policies/:id',
      responses: {
        200: z.custom<typeof policies.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects/:projectId/policies',
      input: insertPolicySchema,
      responses: {
        201: z.custom<typeof policies.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/policies/:id',
      input: insertPolicySchema.partial(),
      responses: {
        200: z.custom<typeof policies.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/policies/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    generateSdk: {
      method: 'GET' as const,
      path: '/api/policies/:id/sdk',
      responses: {
        200: z.object({
          code: z.string(),
          language: z.string(),
          filename: z.string(),
        }),
        404: errorSchemas.notFound,
      },
    },
  },

  // LLM Configs (project-scoped)
  llmConfigs: {
    list: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/llm-configs',
      responses: {
        200: z.array(z.custom<typeof llm_configs.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/projects/:projectId/llm-configs',
      input: insertLlmConfigSchema,
      responses: {
        201: z.custom<typeof llm_configs.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/llm-configs/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },

  // Reviews (project-scoped)
  reviews: {
    list: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/reviews',
      input: z.object({
        status: z.enum(['pending', 'reviewed', 'escalated', 'resolved']).optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof reviews.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/reviews/:id',
      responses: {
        200: z.custom<typeof reviews.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    decide: {
      method: 'POST' as const,
      path: '/api/reviews/:id/decide',
      input: z.object({
        decision: z.enum(['safe', 'harmful', 'needs_context']),
        notes: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof reviews.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },

  // Analytics (project-scoped)
  analytics: {
    dashboard: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/analytics/dashboard',
      responses: {
        200: z.object({
          totalEvaluations: z.number(),
          violationRate: z.number(),
          pendingReviews: z.number(),
          activePolicies: z.number(),
          recentAlerts: z.number(),
        }),
      },
    },
    trends: {
      method: 'GET' as const,
      path: '/api/projects/:projectId/analytics/trends',
      responses: {
        200: z.array(z.object({
          date: z.string(),
          count: z.number(),
          category: z.string(),
        })),
      },
    },
  },
};

// ============================================
// HELPER
// ============================================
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
