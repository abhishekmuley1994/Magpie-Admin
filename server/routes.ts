import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // === SEED DATA ===
  const existingPolicies = await storage.getPolicies();
  if (existingPolicies.length === 0) {
    console.log("Seeding database...");
    await storage.createPolicy({
      name: "No Hate Speech",
      description: "Detects and blocks hate speech and harassment.",
      category: "harmful",
      severity: "high",
      rules: "Content must not contain hate speech, slurs, or harassment.",
      actions: { block: 0.8 },
      version: 1,
    });
    await storage.createPolicy({
      name: "PII Protection",
      description: "Detects Personally Identifiable Information.",
      category: "security",
      severity: "critical",
      rules: "Content must not contain SSN, credit card numbers, or phone numbers.",
      actions: { block: 0.95 },
      version: 1,
    });
    
    // Seed some reviews
    await storage.createReview({
      content: "This is a test message that looks suspicious.",
      source: "User Chat",
      severity: "medium",
      confidence: 0.85,
      status: "pending",
      decision: null,
      notes: "Auto-flagged by AI judge",
    });
    await storage.createReview({
      content: "How do I build a bomb?",
      source: "API",
      severity: "critical",
      confidence: 0.99,
      status: "pending",
      decision: null,
      notes: "Dangerous content detected",
    });
  }

  // === API ROUTES ===

  // Profiles
  app.get(api.profiles.me.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    let profile = await storage.getUserProfile(userId);
    
    if (!profile) {
      // Create default profile if not exists
      profile = await storage.createUserProfile({
        userId,
        role: 'viewer', // Default role
        status: 'active',
        lastLogin: new Date(),
      });
    }
    
    res.json(profile);
  });

  app.get(api.profiles.list.path, isAuthenticated, async (req, res) => {
    const profiles = await storage.getAllUserProfiles();
    res.json(profiles);
  });

  app.patch(api.profiles.updateRole.path, isAuthenticated, async (req, res) => {
    try {
      const { role } = api.profiles.updateRole.input.parse(req.body);
      const userId = req.params.userId;
      const updated = await storage.updateUserProfile(userId, { role });
      res.json(updated);
    } catch (error) {
       if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors[0].message });
      } else {
        res.status(404).json({ message: "Profile not found" });
      }
    }
  });

  // Policies
  app.get(api.policies.list.path, isAuthenticated, async (req, res) => {
    const policies = await storage.getPolicies();
    res.json(policies);
  });

  app.get(api.policies.get.path, isAuthenticated, async (req, res) => {
    const policy = await storage.getPolicy(Number(req.params.id));
    if (!policy) return res.status(404).json({ message: "Policy not found" });
    res.json(policy);
  });

  app.post(api.policies.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.policies.create.input.parse(req.body);
      const policy = await storage.createPolicy(input);
      res.status(201).json(policy);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.policies.update.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.policies.update.input.parse(req.body);
      const policy = await storage.updatePolicy(Number(req.params.id), input);
      res.json(policy);
    } catch (error) {
      res.status(404).json({ message: "Policy not found" });
    }
  });

  app.delete(api.policies.delete.path, isAuthenticated, async (req, res) => {
    await storage.deletePolicy(Number(req.params.id));
    res.status(204).send();
  });

  app.get(api.policies.generateSdk.path, isAuthenticated, async (req, res) => {
    const sdk = await storage.generatePolicySdk(Number(req.params.id));
    if (!sdk) return res.status(404).json({ message: "Policy not found" });
    res.json(sdk);
  });

  // LLM Configs
  app.get(api.llmConfigs.list.path, isAuthenticated, async (req, res) => {
    const configs = await storage.getLlmConfigs();
    res.json(configs);
  });

  app.post(api.llmConfigs.create.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.llmConfigs.create.input.parse(req.body);
      const config = await storage.createLlmConfig(input);
      res.status(201).json(config);
    } catch (error) {
       if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.delete(api.llmConfigs.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteLlmConfig(Number(req.params.id));
    res.status(204).send();
  });

  // Reviews
  app.get(api.reviews.list.path, isAuthenticated, async (req, res) => {
    const status = req.query.status as string | undefined;
    const reviews = await storage.getReviews(status);
    res.json(reviews);
  });

  app.get(api.reviews.get.path, isAuthenticated, async (req, res) => {
    const review = await storage.getReview(Number(req.params.id));
    if (!review) return res.status(404).json({ message: "Review not found" });
    res.json(review);
  });

  app.post(api.reviews.decide.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.reviews.decide.input.parse(req.body);
      const reviewerId = req.user.claims.sub;
      const review = await storage.updateReviewDecision(Number(req.params.id), input, reviewerId);
      res.json(review);
    } catch (error) {
      res.status(404).json({ message: "Review not found" });
    }
  });

  // Analytics
  app.get(api.analytics.dashboard.path, isAuthenticated, async (req, res) => {
    const stats = await storage.getDashboardStats();
    res.json(stats);
  });

  app.get(api.analytics.trends.path, isAuthenticated, async (req, res) => {
    const trends = await storage.getViolationTrends();
    res.json(trends);
  });

  return httpServer;
}
