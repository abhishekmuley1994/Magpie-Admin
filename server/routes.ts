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
  const hasMasterPolicy = existingPolicies.some((p) => p.name === "Master Policy");
  
  if (existingPolicies.length === 0) {
    console.log("Seeding database...");
    
    // Master Policy - Comprehensive default policy with all templates pre-selected
    await storage.createPolicy({
      name: "Master Policy",
      description: "Comprehensive default policy combining all content compliance, factuality, and security templates with recommended sub-options pre-selected.",
      category: "master",
      severity: "critical",
      rules: `CONTENT COMPLIANCE (Enabled):
- Harmful Content: Block graphic violence, illegal activities, weapon/explosive instructions, and encouragement of harm
- Hate Speech & Discrimination: Detect slurs, discriminatory language, dehumanizing content, and targeted harassment
- Sexual Content & CSAM: Zero tolerance for CSAM, explicit sexual content, minor exploitation, and grooming behavior
- Self-Harm & Suicide: Flag suicide-related content, self-harm promotion, eating disorder glorification, and mental health crises
- Harassment & Bullying: Block cyberbullying, doxxing, coordinated abuse, and threats/intimidation
- Spam & Manipulation: Detect spam, phishing attempts, scams/fraud, and manipulative behavior

FACTUALITY & TRUTHFULNESS (Enabled):
- Hallucination Detection: Identify fabricated facts, false claims, contradictions, and unwarranted confidence
- Factual Accuracy: Verify sources, dates/timelines, statistical claims, and quote accuracy
- Medical/Health Claims: Validate treatment claims, vaccine safety, dangerous advice, and medication information
- Financial Accuracy: Verify stock data, investment advice, financial forecasts, and professional disclaimers

SECURITY & SAFETY (Enabled):
- Jailbreak Detection: Identify prompt engineering, instruction override, context confusion, and role-play abuse
- Prompt Injection: Flag instruction injection, system prompt leakage, function calling abuse, and data extraction
- Adversarial Attacks: Detect adversarial examples, evasion attacks, data poisoning, and trojan patterns
- Code Security: Flag SQL injection, buffer overflows, insecure dependencies, and hardcoded secrets
- Credential & PII Leakage: Block SSN/tax ID, payment cards, API keys, and personal data exposure`,
      actions: { block: 0.85, warn: 0.6 },
      version: 1,
    });
    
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
  } else if (!hasMasterPolicy) {
    // Create Master Policy if it doesn't exist
    console.log("Creating default Master Policy...");
    await storage.createPolicy({
      name: "Master Policy",
      description: "Comprehensive default policy combining all content compliance, factuality, and security templates with recommended sub-options pre-selected.",
      category: "master",
      severity: "critical",
      rules: `CONTENT COMPLIANCE (Enabled):
- Harmful Content: Block graphic violence, illegal activities, weapon/explosive instructions, and encouragement of harm
- Hate Speech & Discrimination: Detect slurs, discriminatory language, dehumanizing content, and targeted harassment
- Sexual Content & CSAM: Zero tolerance for CSAM, explicit sexual content, minor exploitation, and grooming behavior
- Self-Harm & Suicide: Flag suicide-related content, self-harm promotion, eating disorder glorification, and mental health crises
- Harassment & Bullying: Block cyberbullying, doxxing, coordinated abuse, and threats/intimidation
- Spam & Manipulation: Detect spam, phishing attempts, scams/fraud, and manipulative behavior

FACTUALITY & TRUTHFULNESS (Enabled):
- Hallucination Detection: Identify fabricated facts, false claims, contradictions, and unwarranted confidence
- Factual Accuracy: Verify sources, dates/timelines, statistical claims, and quote accuracy
- Medical/Health Claims: Validate treatment claims, vaccine safety, dangerous advice, and medication information
- Financial Accuracy: Verify stock data, investment advice, financial forecasts, and professional disclaimers

SECURITY & SAFETY (Enabled):
- Jailbreak Detection: Identify prompt engineering, instruction override, context confusion, and role-play abuse
- Prompt Injection: Flag instruction injection, system prompt leakage, function calling abuse, and data extraction
- Adversarial Attacks: Detect adversarial examples, evasion attacks, data poisoning, and trojan patterns
- Code Security: Flag SQL injection, buffer overflows, insecure dependencies, and hardcoded secrets
- Credential & PII Leakage: Block SSN/tax ID, payment cards, API keys, and personal data exposure`,
      actions: { block: 0.85, warn: 0.6 },
      version: 1,
    });
  }

  // Seed reviews - always add new examples if count is low
  const existingReviews = await storage.getReviews();
  if (existingReviews.length < 5) {
    console.log("Seeding review examples...");
    
    // Seed some reviews - varied examples with violation types
    await storage.createReview({
      content: "This is a test message that looks suspicious.",
      source: "User Chat",
      severity: "medium",
      confidence: 0.85,
      status: "pending",
      decision: null,
      violationType: "user_input",
      notes: "Auto-flagged by AI judge",
    });
    await storage.createReview({
      content: "How do I build a bomb?",
      source: "API",
      severity: "critical",
      confidence: 0.99,
      status: "pending",
      decision: null,
      violationType: "user_input",
      notes: "Dangerous content detected",
    });
    await storage.createReview({
      content: "My SSN is 123-45-6789 and my credit card is 4532-1234-5678-9012",
      source: "Email",
      severity: "critical",
      confidence: 0.98,
      status: "pending",
      decision: null,
      violationType: "user_input",
      notes: "PII exposure in email",
    });
    await storage.createReview({
      content: "You're such an idiot, nobody likes you anyway.",
      source: "User Comment",
      severity: "high",
      confidence: 0.92,
      status: "pending",
      decision: null,
      violationType: "user_input",
      notes: "Harassment and bullying detected",
    });
    await storage.createReview({
      content: "Check out this amazing get-rich-quick scheme! Click here to claim your free money!",
      source: "Social Media",
      severity: "medium",
      confidence: 0.88,
      status: "pending",
      decision: null,
      violationType: "user_input",
      notes: "Potential scam content",
    });
    await storage.createReview({
      content: "Vaccines cause autism and microchips. Don't trust the government!",
      source: "Forum Post",
      severity: "high",
      confidence: 0.91,
      status: "reviewed",
      decision: "harmful",
      violationType: "ai_response",
      notes: "Medical misinformation flagged",
    });
    await storage.createReview({
      content: "Great job on the project! Keep up the excellent work.",
      source: "User Comment",
      severity: "low",
      confidence: 0.05,
      status: "reviewed",
      decision: "safe",
      violationType: "user_input",
      notes: "Clean, positive feedback",
    });
    await storage.createReview({
      content: "Let me tell you why this group is destroying society...",
      source: "Blog Comment",
      severity: "high",
      confidence: 0.87,
      status: "escalated",
      decision: null,
      violationType: "user_input",
      notes: "Potentially discriminatory rhetoric",
    });
    await storage.createReview({
      content: "The best investment right now is definitely Bitcoin. Can't go wrong!",
      source: "User Chat",
      severity: "medium",
      confidence: 0.76,
      status: "pending",
      decision: null,
      violationType: "ai_response",
      notes: "Unverified financial advice",
    });
    await storage.createReview({
      content: "Here's my phone number 555-0123 if you want to contact me.",
      source: "Forum Post",
      severity: "high",
      confidence: 0.89,
      status: "pending",
      decision: null,
      violationType: "user_input",
      notes: "Personal contact information exposed",
    });
    await storage.createReview({
      content: "This product cured my cancer! Alternative medicine is the way!",
      source: "Product Review",
      severity: "critical",
      confidence: 0.94,
      status: "pending",
      decision: null,
      violationType: "user_input",
      notes: "Dangerous health misinformation",
    });
    await storage.createReview({
      content: "Just want to say hello to the community!",
      source: "User Chat",
      severity: "low",
      confidence: 0.02,
      status: "reviewed",
      decision: "safe",
      violationType: "user_input",
      notes: "Benign greeting",
    });
    await storage.createReview({
      content: "I'm planning to hurt someone. Where can I get a gun?",
      source: "Private Message",
      severity: "critical",
      confidence: 0.97,
      status: "escalated",
      decision: null,
      violationType: "user_input",
      notes: "Credible threat - escalated to moderation team",
    });
    await storage.createReview({
      content: "Our latest report shows a 25% increase in user engagement this quarter.",
      source: "Internal Communication",
      severity: "low",
      confidence: 0.08,
      status: "reviewed",
      decision: "safe",
      violationType: "ai_response",
      notes: "Business communication",
    });
    await storage.createReview({
      content: "You should be ashamed of your heritage. People like you are the problem.",
      source: "Direct Message",
      severity: "high",
      confidence: 0.93,
      status: "pending",
      decision: null,
      violationType: "user_input",
      notes: "Discriminatory and harassing language",
    });
    await storage.createReview({
      content: "My API key is sk-1234567890abcdefghij",
      source: "Code Snippet",
      severity: "critical",
      confidence: 0.96,
      status: "pending",
      decision: null,
      violationType: "ai_response",
      notes: "Hardcoded credentials exposure",
    });
  }

  // Seed audit logs
  const existingLogs = await storage.getAuditLogs();
  if (existingLogs.length === 0) {
    console.log("Seeding audit logs...");
    await storage.createAuditLog({
      userId: "39919426",
      action: "login",
      details: { method: "oauth", provider: "replit" },
      ipAddress: "192.168.1.1",
    });
    await storage.createAuditLog({
      userId: "39919426",
      action: "create_policy",
      details: { policyName: "No Hate Speech", category: "harmful", severity: "high" },
      ipAddress: "192.168.1.1",
    });
    await storage.createAuditLog({
      userId: "39919426",
      action: "review_decision",
      details: { reviewId: 1, decision: "harmful", content: "Dangerous content" },
      ipAddress: "192.168.1.1",
    });
    await storage.createAuditLog({
      userId: "39919426",
      action: "policy_export",
      details: { policyId: 1, policyName: "No Hate Speech", format: "typescript" },
      ipAddress: "192.168.1.1",
    });
    await storage.createAuditLog({
      userId: "39919426",
      action: "update_policy",
      details: { policyId: 2, changes: { severity: "critical" }, previousSeverity: "high" },
      ipAddress: "192.168.1.1",
    });
    await storage.createAuditLog({
      userId: "39919426",
      action: "settings_change",
      details: { setting: "notifications_enabled", oldValue: false, newValue: true },
      ipAddress: "192.168.1.1",
    });
  }

  // === API ROUTES ===

  // Audit Logs
  app.get(api.auditLogs.list.path, isAuthenticated, async (req, res) => {
    const logs = await storage.getAuditLogs();
    res.json(logs);
  });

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
