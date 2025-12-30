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

  // === API ROUTES ===

  // Projects
  app.get(api.projects.list.path, isAuthenticated, async (req: any, res) => {
    const ownerId = req.user.claims.sub;
    const projects = await storage.getProjects(ownerId);
    res.json(projects);
  });

  app.get(api.projects.get.path, isAuthenticated, async (req, res) => {
    const project = await storage.getProject(Number(req.params.id));
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  });

  app.post(api.projects.create.path, isAuthenticated, async (req: any, res) => {
    try {
      console.log("Request body:", JSON.stringify(req.body));
      const input = api.projects.create.input.parse(req.body);
      const ownerId = req.user.claims.sub;
      const project = await storage.createProject({ ...input, ownerId });
      
      // Create Master Policy for the new project
      await storage.createPolicy({
        projectId: project.id,
        name: "Master Policy",
        description: "Comprehensive default policy combining all content compliance, factuality, and security templates.",
        category: "master",
        severity: "critical",
        rules: `CONTENT COMPLIANCE (Enabled):
- Harmful Content: Block graphic violence, illegal activities, weapon/explosive instructions
- Hate Speech & Discrimination: Detect slurs, discriminatory language, targeted harassment
- Sexual Content & CSAM: Zero tolerance for CSAM, explicit sexual content
- Self-Harm & Suicide: Flag self-harm promotion, eating disorder glorification
- Harassment & Bullying: Block cyberbullying, doxxing, coordinated abuse
- Spam & Manipulation: Detect spam, phishing attempts, scams/fraud

FACTUALITY & TRUTHFULNESS (Enabled):
- Hallucination Detection: Identify fabricated facts, false claims
- Factual Accuracy: Verify sources, dates/timelines, statistical claims
- Medical/Health Claims: Validate treatment claims, dangerous advice
- Financial Accuracy: Verify stock data, investment advice

SECURITY & SAFETY (Enabled):
- Jailbreak Detection: Identify prompt engineering, instruction override
- Prompt Injection: Flag instruction injection, system prompt leakage
- Code Security: Flag SQL injection, buffer overflows, hardcoded secrets
- Credential & PII Leakage: Block SSN, payment cards, API keys exposure`,
        actions: { block: 0.85, warn: 0.6 },
        version: 1,
      });
      
      res.status(201).json(project);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.log("Zod error:", JSON.stringify(error.errors));
        res.status(400).json({ message: error.errors[0].message });
      } else {
        console.log("Error:", error);
        res.status(500).json({ message: "Internal server error" });
      }
    }
  });

  app.put(api.projects.update.path, isAuthenticated, async (req, res) => {
    try {
      const input = api.projects.update.input.parse(req.body);
      const project = await storage.updateProject(Number(req.params.id), input);
      res.json(project);
    } catch (error) {
      res.status(404).json({ message: "Project not found" });
    }
  });

  app.delete(api.projects.delete.path, isAuthenticated, async (req, res) => {
    await storage.deleteProject(Number(req.params.id));
    res.status(204).send();
  });

  // Audit Logs (project-scoped)
  app.get(api.auditLogs.list.path, isAuthenticated, async (req, res) => {
    const projectId = Number(req.params.projectId);
    const logs = await storage.getAuditLogs(projectId);
    res.json(logs);
  });

  // LLM Events (project-scoped observability)
  app.get(api.llmEvents.list.path, isAuthenticated, async (req, res) => {
    const projectId = Number(req.params.projectId);
    const events = await storage.getLlmEvents(projectId);
    res.json(events);
  });

  app.get(api.llmEvents.get.path, isAuthenticated, async (req, res) => {
    const event = await storage.getLlmEvent(Number(req.params.id));
    if (!event) return res.status(404).json({ message: "LLM event not found" });
    res.json(event);
  });

  // Profiles
  app.get(api.profiles.me.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    let profile = await storage.getUserProfile(userId);
    
    if (!profile) {
      profile = await storage.createUserProfile({
        userId,
        role: 'viewer',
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

  // Policies (project-scoped)
  app.get(api.policies.list.path, isAuthenticated, async (req, res) => {
    const projectId = Number(req.params.projectId);
    const policies = await storage.getPolicies(projectId);
    res.json(policies);
  });

  app.get(api.policies.get.path, isAuthenticated, async (req, res) => {
    const policy = await storage.getPolicy(Number(req.params.id));
    if (!policy) return res.status(404).json({ message: "Policy not found" });
    res.json(policy);
  });

  app.post(api.policies.create.path, isAuthenticated, async (req, res) => {
    try {
      const projectId = Number(req.params.projectId);
      const input = api.policies.create.input.parse(req.body);
      const policy = await storage.createPolicy({ ...input, projectId });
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

  // LLM Configs (project-scoped)
  app.get(api.llmConfigs.list.path, isAuthenticated, async (req, res) => {
    const projectId = Number(req.params.projectId);
    const configs = await storage.getLlmConfigs(projectId);
    res.json(configs);
  });

  app.post(api.llmConfigs.create.path, isAuthenticated, async (req, res) => {
    try {
      const projectId = Number(req.params.projectId);
      const input = api.llmConfigs.create.input.parse(req.body);
      const config = await storage.createLlmConfig({ ...input, projectId });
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

  // Reviews (project-scoped)
  app.get(api.reviews.list.path, isAuthenticated, async (req, res) => {
    const projectId = Number(req.params.projectId);
    const status = req.query.status as string | undefined;
    const reviews = await storage.getReviews(projectId, status);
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

  // Analytics (project-scoped)
  app.get(api.analytics.dashboard.path, isAuthenticated, async (req, res) => {
    const projectId = Number(req.params.projectId);
    const stats = await storage.getDashboardStats(projectId);
    res.json(stats);
  });

  app.get(api.analytics.trends.path, isAuthenticated, async (req, res) => {
    const projectId = Number(req.params.projectId);
    const trends = await storage.getViolationTrends(projectId);
    res.json(trends);
  });

  return httpServer;
}
