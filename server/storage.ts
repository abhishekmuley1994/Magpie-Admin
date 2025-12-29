import { db } from "./db";
import {
  users, user_profiles, policies, llm_configs, reviews, audit_logs,
  type User, type InsertUser,
  type UserProfile, type InsertUserProfile, type UpdateUserProfile,
  type Policy, type InsertPolicy, type UpdatePolicy,
  type LlmConfig, type InsertLlmConfig, type UpdateLlmConfig,
  type Review, type InsertReview, type ReviewDecision,
  type DashboardStats, type ViolationTrend
} from "@shared/schema";
import { eq, desc, sql, and } from "drizzle-orm";

export interface IStorage {
  // Profiles
  getUserProfile(userId: string): Promise<UserProfile | undefined>;
  getAllUserProfiles(): Promise<UserProfile[]>;
  createUserProfile(profile: InsertUserProfile): Promise<UserProfile>;
  updateUserProfile(userId: string, updates: UpdateUserProfile): Promise<UserProfile>;

  // Policies
  getPolicies(): Promise<Policy[]>;
  getPolicy(id: number): Promise<Policy | undefined>;
  createPolicy(policy: InsertPolicy): Promise<Policy>;
  updatePolicy(id: number, updates: UpdatePolicy): Promise<Policy>;
  deletePolicy(id: number): Promise<void>;
  generatePolicySdk(id: number): Promise<{ code: string; language: string; filename: string } | undefined>;

  // LLM Configs
  getLlmConfigs(): Promise<LlmConfig[]>;
  createLlmConfig(config: InsertLlmConfig): Promise<LlmConfig>;
  deleteLlmConfig(id: number): Promise<void>;

  // Reviews
  getReviews(status?: string): Promise<Review[]>;
  getReview(id: number): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
  updateReviewDecision(id: number, decision: ReviewDecision, reviewerId: string): Promise<Review>;

  // Audit Logs
  getAuditLogs(): Promise<any[]>;
  createAuditLog(log: any): Promise<any>;

  // Analytics
  getDashboardStats(): Promise<DashboardStats>;
  getViolationTrends(): Promise<ViolationTrend[]>;
}

export class DatabaseStorage implements IStorage {
  // Profiles
  async getUserProfile(userId: string): Promise<UserProfile | undefined> {
    const [profile] = await db.select().from(user_profiles).where(eq(user_profiles.userId, userId));
    return profile;
  }

  async getAllUserProfiles(): Promise<UserProfile[]> {
    return await db.select().from(user_profiles);
  }

  async createUserProfile(profile: InsertUserProfile): Promise<UserProfile> {
    const [newProfile] = await db.insert(user_profiles).values(profile).returning();
    return newProfile;
  }

  async updateUserProfile(userId: string, updates: UpdateUserProfile): Promise<UserProfile> {
    const [updated] = await db
      .update(user_profiles)
      .set(updates)
      .where(eq(user_profiles.userId, userId))
      .returning();
    return updated;
  }

  // Policies
  async getPolicies(): Promise<Policy[]> {
    return await db.select().from(policies).orderBy(desc(policies.createdAt));
  }

  async getPolicy(id: number): Promise<Policy | undefined> {
    const [policy] = await db.select().from(policies).where(eq(policies.id, id));
    return policy;
  }

  async createPolicy(policy: InsertPolicy): Promise<Policy> {
    const [newPolicy] = await db.insert(policies).values(policy).returning();
    return newPolicy;
  }

  async updatePolicy(id: number, updates: UpdatePolicy): Promise<Policy> {
    const [updated] = await db
      .update(policies)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(policies.id, id))
      .returning();
    return updated;
  }

  async deletePolicy(id: number): Promise<void> {
    await db.delete(policies).where(eq(policies.id, id));
  }

  async generatePolicySdk(id: number): Promise<{ code: string; language: string; filename: string } | undefined> {
    const policy = await this.getPolicy(id);
    if (!policy) return undefined;

    const sdkCode = `/**
 * ${policy.name} Policy SDK
 * Auto-generated integration code for content moderation
 */

interface PolicyCheckResult {
  isSafe: boolean;
  severity: string;
  confidence: number;
  violations: string[];
}

interface PolicyConfig {
  name: string;
  category: string;
  severity: string;
  rules: string;
  blockThreshold: number;
}

const POLICY_CONFIG: PolicyConfig = {
  name: "${policy.name}",
  category: "${policy.category}",
  severity: "${policy.severity}",
  rules: "${(policy.rules || '').replace(/"/g, '\\"')}",
  blockThreshold: ${(policy.actions as any)?.block || 0.8},
};

/**
 * Check if content violates the ${policy.name} policy
 * @param content - The content to check
 * @returns {PolicyCheckResult} Analysis result
 */
export function checkPolicy(content: string): PolicyCheckResult {
  // This is a placeholder that demonstrates SDK integration
  // In production, this would call your AI Judge backend with this policy
  
  const violations: string[] = [];
  const keywordLists = parseRules(POLICY_CONFIG.rules);
  
  for (const keyword of keywordLists) {
    if (content.toLowerCase().includes(keyword.toLowerCase())) {
      violations.push(keyword);
    }
  }

  const confidence = Math.min(violations.length * 0.3, 1.0);
  const isSafe = confidence < POLICY_CONFIG.blockThreshold;

  return {
    isSafe,
    severity: POLICY_CONFIG.severity,
    confidence,
    violations,
  };
}

/**
 * Parse natural language rules into keyword list
 */
function parseRules(rules: string): string[] {
  // Extract keywords from rules (simplified parser)
  const matches = rules.match(/'([^']+)'/g) || [];
  return matches.map(m => m.replace(/'/g, ''));
}

// ============================================
// USAGE EXAMPLES
// ============================================

/*
// Example 1: Basic content check
const result = checkPolicy("This is some content to check");
console.log("Is safe?", result.isSafe);
console.log("Confidence:", result.confidence);
console.log("Violations found:", result.violations);

// Example 2: Integration with your app
async function moderateUserComment(comment: string) {
  const check = checkPolicy(comment);
  
  if (!check.isSafe) {
    console.warn(\`Content violates \${POLICY_CONFIG.name} policy\`);
    // Take action: block, quarantine, or flag for review
    return { allowed: false, reason: check.violations[0] };
  }
  
  return { allowed: true };
}

// Example 3: Batch checking
const comments = [
  "User comment 1",
  "User comment 2",
  "User comment 3",
];

comments.forEach(comment => {
  const result = checkPolicy(comment);
  console.log(\`\${comment}: \${result.isSafe ? "SAFE" : "BLOCKED"}\`);
});
*/

export type { PolicyCheckResult, PolicyConfig };
`;

    const filename = `${policy.name.toLowerCase().replace(/\\s+/g, '-')}-policy.ts`;

    return {
      code: sdkCode,
      language: 'typescript',
      filename,
    };
  }

  // LLM Configs
  async getLlmConfigs(): Promise<LlmConfig[]> {
    return await db.select().from(llm_configs).orderBy(desc(llm_configs.createdAt));
  }

  async createLlmConfig(config: InsertLlmConfig): Promise<LlmConfig> {
    const [newConfig] = await db.insert(llm_configs).values(config).returning();
    return newConfig;
  }

  async deleteLlmConfig(id: number): Promise<void> {
    await db.delete(llm_configs).where(eq(llm_configs.id, id));
  }

  // Reviews
  async getReviews(status?: string): Promise<any[]> {
    // Returns reviews with joined policy info and reviewer user info
    const query = db
      .select({
        review: reviews,
        policyName: policies.name,
        reviewerName: sql<string>`COALESCE(CONCAT(${users.firstName}, ' ', ${users.lastName}), '')`,
      })
      .from(reviews)
      .leftJoin(policies, eq(reviews.policyId, policies.id))
      .leftJoin(users, eq(reviews.reviewerId, users.id));
    
    if (status) {
      query.where(eq(reviews.status, status));
    }
    
    const results = await query.orderBy(desc(reviews.createdAt));
    
    // Transform results to flatten structure
    return results.map(r => ({
      ...r.review,
      policyName: r.policyName,
      reviewerName: r.reviewerName,
    }));
  }

  async getReview(id: number): Promise<any | undefined> {
    // Returns review with joined policy info and reviewer user info
    const results = await db
      .select({
        review: reviews,
        policyName: policies.name,
        reviewerName: sql<string>`COALESCE(CONCAT(${users.firstName}, ' ', ${users.lastName}), '')`,
      })
      .from(reviews)
      .leftJoin(policies, eq(reviews.policyId, policies.id))
      .leftJoin(users, eq(reviews.reviewerId, users.id))
      .where(eq(reviews.id, id));
    
    if (results.length === 0) return undefined;
    
    const r = results[0];
    return {
      ...r.review,
      policyName: r.policyName,
      reviewerName: r.reviewerName,
    };
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async updateReviewDecision(id: number, decision: ReviewDecision, reviewerId: string): Promise<Review> {
    const [updated] = await db
      .update(reviews)
      .set({
        decision: decision.decision,
        notes: decision.notes,
        status: 'reviewed',
        reviewerId: reviewerId,
        reviewedAt: new Date(),
      })
      .where(eq(reviews.id, id))
      .returning();
    return updated;
  }

  // Analytics
  async getDashboardStats(): Promise<DashboardStats> {
    const [totalEvaluations] = await db.select({ count: sql<number>`count(*)` }).from(reviews);
    const [pendingReviews] = await db.select({ count: sql<number>`count(*)` }).from(reviews).where(eq(reviews.status, 'pending'));
    const [activePolicies] = await db.select({ count: sql<number>`count(*)` }).from(policies).where(eq(policies.isEnabled, true));
    
    // Violation rate: harmful / total reviewed
    const [harmfulCount] = await db.select({ count: sql<number>`count(*)` }).from(reviews).where(eq(reviews.decision, 'harmful'));
    const violationRate = totalEvaluations.count > 0 ? (harmfulCount.count / totalEvaluations.count) * 100 : 0;

    return {
      totalEvaluations: Number(totalEvaluations.count),
      violationRate: Number(violationRate.toFixed(1)),
      pendingReviews: Number(pendingReviews.count),
      activePolicies: Number(activePolicies.count),
      recentAlerts: 0, // Mock for now
    };
  }

  async getViolationTrends(): Promise<ViolationTrend[]> {
    // Mock trend data for now, real implementation would group by date
    return [
      { date: '2025-01-01', count: 12, category: 'harmful' },
      { date: '2025-01-02', count: 19, category: 'harmful' },
      { date: '2025-01-03', count: 8, category: 'harmful' },
      { date: '2025-01-04', count: 15, category: 'harmful' },
      { date: '2025-01-05', count: 22, category: 'harmful' },
    ];
  }

  // Audit Logs
  async getAuditLogs(): Promise<any[]> {
    return await db.select().from(audit_logs).orderBy(desc(audit_logs.createdAt));
  }

  async createAuditLog(log: any): Promise<any> {
    const [newLog] = await db.insert(audit_logs).values(log).returning();
    return newLog;
  }
}

export const storage = new DatabaseStorage();
