import { pgTable, text, serial, integer, boolean, timestamp, jsonb, varchar, real } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import Auth Models - CRITICAL for Replit Auth
export * from "./models/auth";
import { users } from "./models/auth";

// === TABLE DEFINITIONS ===

// Projects - Container for all moderation resources
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  ownerId: varchar("owner_id").notNull(), // Links to auth.users.id
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// US-002: Role-Based Access Setup - Roles are stored on the user or via a mapping.
// For MVP simplicity, we can add a 'role' column to the users table if we could edit it,
// but Replit Auth owns that table. We can create a `user_roles` table or just use `users` metadata if possible.
// Better: Create a separate table for app-specific user data that links to auth.users.
export const user_profiles = pgTable("user_profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().unique(), // Links to auth.users.id
  role: text("role", { enum: ['super_admin', 'admin', 'reviewer', 'analyst', 'viewer'] }).default('viewer').notNull(),
  department: text("department"),
  status: text("status", { enum: ['active', 'suspended', 'invited'] }).default('active'),
  lastLogin: timestamp("last_login"),
});

// US-008: Content Policies
export const policies = pgTable("policies", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(), // e.g., 'harmful', 'pii', 'tone'
  severity: text("severity", { enum: ['low', 'medium', 'high', 'critical'] }).default('medium'),
  isEnabled: boolean("is_enabled").default(true),
  rules: text("rules"), // Natural language rules
  actions: jsonb("actions"), // { block: 0.9, warn: 0.7 } - Thresholds
  version: integer("version").default(1),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// US-005: LLM Integration Setup
export const llm_configs = pgTable("llm_configs", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  name: text("name").notNull(),
  provider: text("provider").notNull(), // 'openai', 'anthropic', 'local'
  endpoint: text("endpoint"),
  apiKey: text("api_key"), // Encrypted in real app
  modelName: text("model_name"),
  isDefault: boolean("is_default").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// US-017: Reviews / Flagged Content
export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  content: text("content").notNull(),
  source: text("source"), // Where it came from
  violationType: text("violation_type", { enum: ['user_input', 'ai_response'] }).default('user_input'), // Whether user or AI generated the violation
  policyId: integer("policy_id").references(() => policies.id),
  severity: text("severity"), // Detected severity
  confidence: real("confidence"), // AI Judge confidence 0.0-1.0
  status: text("status", { enum: ['pending', 'reviewed', 'escalated', 'resolved'] }).default('pending'),
  decision: text("decision", { enum: ['safe', 'harmful', 'needs_context'] }),
  reviewerId: varchar("reviewer_id"), // Links to auth.users.id
  reviewedAt: timestamp("reviewed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// US-027: Audit Logs
export const audit_logs = pgTable("audit_logs", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").references(() => projects.id),
  userId: varchar("user_id").notNull(),
  action: text("action").notNull(), // 'login', 'create_policy', etc.
  details: jsonb("details"),
  ipAddress: text("ip_address"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === RELATIONS ===
export const projectsRelations = relations(projects, ({ one, many }) => ({
  owner: one(users, {
    fields: [projects.ownerId],
    references: [users.id],
  }),
  policies: many(policies),
  reviews: many(reviews),
  auditLogs: many(audit_logs),
  llmConfigs: many(llm_configs),
}));

export const userProfilesRelations = relations(user_profiles, ({ one }) => ({
  user: one(users, {
    fields: [user_profiles.userId],
    references: [users.id],
  }),
}));

export const policiesRelations = relations(policies, ({ one, many }) => ({
  project: one(projects, {
    fields: [policies.projectId],
    references: [projects.id],
  }),
  reviews: many(reviews),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  project: one(projects, {
    fields: [reviews.projectId],
    references: [projects.id],
  }),
  policy: one(policies, {
    fields: [reviews.policyId],
    references: [policies.id],
  }),
}));

export const auditLogsRelations = relations(audit_logs, ({ one }) => ({
  project: one(projects, {
    fields: [audit_logs.projectId],
    references: [projects.id],
  }),
}));

export const llmConfigsRelations = relations(llm_configs, ({ one }) => ({
  project: one(projects, {
    fields: [llm_configs.projectId],
    references: [projects.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertProjectSchema = createInsertSchema(projects)
  .omit({ id: true, createdAt: true, updatedAt: true, ownerId: true })
  .extend({ description: z.string().optional().nullable() });
export const insertUserProfileSchema = createInsertSchema(user_profiles);
export const insertPolicySchema = createInsertSchema(policies).omit({ id: true, createdAt: true, updatedAt: true });
export const insertLlmConfigSchema = createInsertSchema(llm_configs).omit({ id: true, createdAt: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, createdAt: true, reviewedAt: true });
export const insertAuditLogSchema = createInsertSchema(audit_logs).omit({ id: true, createdAt: true });

// === EXPLICIT API CONTRACT TYPES ===

// Projects
export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;
export type UpdateProject = Partial<InsertProject>;

// Profiles
export type UserProfile = typeof user_profiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type UpdateUserProfile = Partial<InsertUserProfile>;

// Policies
export type Policy = typeof policies.$inferSelect;
export type InsertPolicy = z.infer<typeof insertPolicySchema>;
export type UpdatePolicy = Partial<InsertPolicy>;

// LLM Configs
export type LlmConfig = typeof llm_configs.$inferSelect;
export type InsertLlmConfig = z.infer<typeof insertLlmConfigSchema>;
export type UpdateLlmConfig = Partial<InsertLlmConfig>;

// Reviews
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type ReviewDecision = {
  decision: 'safe' | 'harmful' | 'needs_context';
  notes?: string;
};

// Audit Logs
export type AuditLog = typeof audit_logs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

// Analytics / Dashboard types
export type DashboardStats = {
  totalEvaluations: number;
  violationRate: number;
  pendingReviews: number;
  activePolicies: number;
  recentAlerts: number;
};

export type ViolationTrend = {
  date: string;
  count: number;
  category: string;
};
