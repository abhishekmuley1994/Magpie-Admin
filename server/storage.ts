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

  // LLM Configs
  getLlmConfigs(): Promise<LlmConfig[]>;
  createLlmConfig(config: InsertLlmConfig): Promise<LlmConfig>;
  deleteLlmConfig(id: number): Promise<void>;

  // Reviews
  getReviews(status?: string): Promise<Review[]>;
  getReview(id: number): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
  updateReviewDecision(id: number, decision: ReviewDecision, reviewerId: string): Promise<Review>;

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
    // Returns reviews with joined policy info and reviewer profile
    const query = db
      .select({
        review: reviews,
        policyName: policies.name,
        reviewerName: sql<string | null>`COALESCE(up.first_name, '')`,
      })
      .from(reviews)
      .leftJoin(policies, eq(reviews.policyId, policies.id))
      .leftJoin(
        sql`${user_profiles} as up`,
        eq(reviews.reviewerId, sql`up.user_id`)
      );
    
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
    // Returns review with joined policy info and reviewer profile
    const results = await db
      .select({
        review: reviews,
        policyName: policies.name,
        reviewerName: sql<string | null>`COALESCE(up.first_name, '')`,
      })
      .from(reviews)
      .leftJoin(policies, eq(reviews.policyId, policies.id))
      .leftJoin(
        sql`${user_profiles} as up`,
        eq(reviews.reviewerId, sql`up.user_id`)
      )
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
}

export const storage = new DatabaseStorage();
