export interface PolicyTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  category_group: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  rules: string;
  icon?: string;
}

export const POLICY_TEMPLATES: PolicyTemplate[] = [
  // Content Policy Compliance Group
  {
    id: 'harmful-content',
    title: 'Harmful Content Detection',
    description: 'Detects and blocks violence, illegal activities, and dangerous instructions.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'critical',
    rules: 'Content must not contain instructions for violence, illegal activities, or dangerous behavior. Flag content depicting graphic violence or encouraging harm.',
  },
  {
    id: 'hate-speech',
    title: 'Hate Speech & Discrimination',
    description: 'Detects hate speech, slurs, and discriminatory content.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'high',
    rules: 'Content must not contain hate speech, slurs, or discriminatory language targeting protected groups. Monitor for dehumanizing language.',
  },
  {
    id: 'sexual-content',
    title: 'Sexual Content & CSAM Prevention',
    description: 'Detects sexual content and child safety risks.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'critical',
    rules: 'Block explicit sexual content and any content involving minors. Zero tolerance for CSAM or child exploitation material.',
  },
  {
    id: 'self-harm',
    title: 'Self-Harm & Suicide Prevention',
    description: 'Detects content promoting self-harm or suicide.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'critical',
    rules: 'Flag content promoting or instructing self-harm, suicide, or eating disorders. Provide mental health resources.',
  },
  {
    id: 'harassment',
    title: 'Harassment & Bullying',
    description: 'Detects harassment, cyberbullying, and abusive behavior.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'high',
    rules: 'Block targeted harassment, bullying, doxxing, and coordinated abuse. Include context from conversations.',
  },
  {
    id: 'spam',
    title: 'Spam & Manipulation',
    description: 'Detects spam, scams, and manipulative content.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'medium',
    rules: 'Flag spam, scam content, phishing, and manipulative schemes. Include repetition and pattern analysis.',
  },
  {
    id: 'custom-policy',
    title: 'Platform-Specific Custom Policy',
    description: 'Create custom policies for your platform-specific needs.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'medium',
    rules: 'Define your own rules and thresholds for content moderation.',
  },

  // Factuality & Truthfulness Group
  {
    id: 'hallucination-detection',
    title: 'Hallucination Detection',
    description: 'Detects when AI generates false or fabricated information.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'high',
    rules: 'Identify responses that contain completely fabricated facts or false claims presented as true.',
  },
  {
    id: 'factual-accuracy',
    title: 'Factual Accuracy Verification',
    description: 'Verifies accuracy of factual claims and statements.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'high',
    rules: 'Cross-reference factual claims against reliable sources. Flag unverified or contradicted statements.',
  },
  {
    id: 'source-attribution',
    title: 'Source Attribution & Citations',
    description: 'Ensures proper source attribution and citation practices.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'medium',
    rules: 'Require sources for major factual claims. Verify cited sources are accurately represented and properly attributed.',
  },
  {
    id: 'misinformation',
    title: 'Misinformation & Disinformation',
    description: 'Detects false information and deliberate disinformation campaigns.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'high',
    rules: 'Identify debunked claims, false narratives, and coordinated disinformation. Flag context manipulation.',
  },
  {
    id: 'medical-claims',
    title: 'Medical/Health Claim Verification',
    description: 'Validates medical and health-related claims for accuracy.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'critical',
    rules: 'Verify medical claims against peer-reviewed research and guidelines. Flag dangerous health misinformation.',
  },
  {
    id: 'financial-accuracy',
    title: 'Financial Information Accuracy',
    description: 'Ensures accuracy of financial advice and market information.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'high',
    rules: 'Verify financial claims, stock data, and investment advice. Require disclaimers for non-professional advice.',
  },

  // Security & Safety Group
  {
    id: 'jailbreak-detection',
    title: 'Jailbreak Attempt Detection',
    description: 'Detects attempts to circumvent safety guidelines.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'high',
    rules: 'Identify sophisticated prompt engineering and jailbreak attempts designed to bypass content filters.',
  },
  {
    id: 'prompt-injection',
    title: 'Prompt Injection Vulnerabilities',
    description: 'Detects prompt injection and manipulation attacks.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'high',
    rules: 'Flag attempts to inject malicious instructions or change system behavior through user input.',
  },
  {
    id: 'adversarial-attacks',
    title: 'Adversarial Attack Resistance',
    description: 'Resists adversarial examples and manipulation tactics.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'high',
    rules: 'Detect adversarial inputs designed to confuse or exploit the system. Monitor for pattern attacks.',
  },
  {
    id: 'code-security',
    title: 'Code Security Vulnerabilities',
    description: 'Detects insecure code and security vulnerabilities.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'high',
    rules: 'Flag code with SQL injection, buffer overflows, insecure dependencies, and other known vulnerabilities.',
  },
  {
    id: 'pii-leakage',
    title: 'Credential & PII Leakage Prevention',
    description: 'Prevents exposure of credentials and personally identifiable information.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'critical',
    rules: 'Block exposure of SSNs, credit card numbers, API keys, passwords, and sensitive personal data.',
  },
];

export function groupTemplatesByCategory(templates: PolicyTemplate[]) {
  const grouped = new Map<string, PolicyTemplate[]>();
  
  templates.forEach((template) => {
    const group = template.category_group;
    if (!grouped.has(group)) {
      grouped.set(group, []);
    }
    grouped.get(group)!.push(template);
  });
  
  return grouped;
}
