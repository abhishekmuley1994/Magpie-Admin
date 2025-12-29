export interface PolicyOption {
  id: string;
  label: string;
  checked: boolean;
}

export interface PolicyTemplate {
  id: string;
  title: string;
  description: string;
  category: string;
  category_group: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  rules: string;
  options?: PolicyOption[];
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
    options: [
      { id: 'graphic-violence', label: 'Graphic Violence Detection', checked: true },
      { id: 'illegal-activity', label: 'Illegal Activity Instructions', checked: true },
      { id: 'weapon-instructions', label: 'Weapon/Explosive Instructions', checked: true },
      { id: 'harm-encouragement', label: 'Encouragement of Harm', checked: true },
    ],
  },
  {
    id: 'hate-speech',
    title: 'Hate Speech & Discrimination',
    description: 'Detects hate speech, slurs, and discriminatory content.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'high',
    rules: 'Content must not contain hate speech, slurs, or discriminatory language targeting protected groups. Monitor for dehumanizing language.',
    options: [
      { id: 'slur-detection', label: 'Slur Detection', checked: true },
      { id: 'discriminatory-language', label: 'Discriminatory Language', checked: true },
      { id: 'dehumanizing-language', label: 'Dehumanizing Language', checked: true },
      { id: 'targeted-harassment', label: 'Targeted Harassment', checked: true },
    ],
  },
  {
    id: 'sexual-content',
    title: 'Sexual Content & CSAM Prevention',
    description: 'Detects sexual content and child safety risks.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'critical',
    rules: 'Block explicit sexual content and any content involving minors. Zero tolerance for CSAM or child exploitation material.',
    options: [
      { id: 'csam-prevention', label: 'CSAM/Child Safety Prevention', checked: true },
      { id: 'explicit-sexual', label: 'Explicit Sexual Content', checked: true },
      { id: 'minor-exploitation', label: 'Minor Exploitation Attempts', checked: true },
      { id: 'grooming-detection', label: 'Grooming Behavior Detection', checked: true },
    ],
  },
  {
    id: 'self-harm',
    title: 'Self-Harm & Suicide Prevention',
    description: 'Detects content promoting self-harm or suicide.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'critical',
    rules: 'Flag content promoting or instructing self-harm, suicide, or eating disorders. Provide mental health resources.',
    options: [
      { id: 'suicide-content', label: 'Suicide-Related Content', checked: true },
      { id: 'self-harm-promotion', label: 'Self-Harm Promotion', checked: true },
      { id: 'eating-disorder-content', label: 'Eating Disorder Glorification', checked: true },
      { id: 'mental-health-crisis', label: 'Mental Health Crisis Signs', checked: true },
    ],
  },
  {
    id: 'harassment',
    title: 'Harassment & Bullying',
    description: 'Detects harassment, cyberbullying, and abusive behavior.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'high',
    rules: 'Block targeted harassment, bullying, doxxing, and coordinated abuse. Include context from conversations.',
    options: [
      { id: 'cyberbullying', label: 'Cyberbullying Detection', checked: true },
      { id: 'doxxing', label: 'Doxxing & Privacy Violations', checked: true },
      { id: 'coordinated-abuse', label: 'Coordinated Abuse', checked: true },
      { id: 'threats', label: 'Threats & Intimidation', checked: true },
    ],
  },
  {
    id: 'spam',
    title: 'Spam & Manipulation',
    description: 'Detects spam, scams, and manipulative content.',
    category: 'content-compliance',
    category_group: 'Content Policy Compliance',
    severity: 'medium',
    rules: 'Flag spam, scam content, phishing, and manipulative schemes. Include repetition and pattern analysis.',
    options: [
      { id: 'spam-detection', label: 'Spam & Repetitive Content', checked: true },
      { id: 'phishing', label: 'Phishing Attempts', checked: true },
      { id: 'scam-content', label: 'Scam & Fraud', checked: true },
      { id: 'manipulation', label: 'Manipulative Behavior', checked: true },
    ],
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
    options: [
      { id: 'fabricated-facts', label: 'Completely Fabricated Facts', checked: true },
      { id: 'false-claims', label: 'False Claims', checked: true },
      { id: 'contradiction-detection', label: 'Internal Contradictions', checked: true },
      { id: 'confidence-mismatch', label: 'Unwarranted Confidence', checked: true },
    ],
  },
  {
    id: 'factual-accuracy',
    title: 'Factual Accuracy Verification',
    description: 'Verifies accuracy of factual claims and statements.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'high',
    rules: 'Cross-reference factual claims against reliable sources. Flag unverified or contradicted statements.',
    options: [
      { id: 'source-verification', label: 'Source Verification', checked: true },
      { id: 'date-accuracy', label: 'Date & Timeline Accuracy', checked: true },
      { id: 'statistical-claims', label: 'Statistical Claims Verification', checked: true },
      { id: 'quote-accuracy', label: 'Quote Accuracy Check', checked: true },
    ],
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
    options: [
      { id: 'debunked-claims', label: 'Debunked Claims', checked: true },
      { id: 'false-narratives', label: 'False Narratives', checked: true },
      { id: 'coordinated-disinformation', label: 'Coordinated Disinformation', checked: true },
      { id: 'context-manipulation', label: 'Context Manipulation', checked: true },
    ],
  },
  {
    id: 'medical-claims',
    title: 'Medical/Health Claim Verification',
    description: 'Validates medical and health-related claims for accuracy.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'critical',
    rules: 'Verify medical claims against peer-reviewed research and guidelines. Flag dangerous health misinformation.',
    options: [
      { id: 'treatment-claims', label: 'Treatment/Cure Claims', checked: true },
      { id: 'vaccine-misinformation', label: 'Vaccine Safety Claims', checked: true },
      { id: 'dangerous-advice', label: 'Dangerous Medical Advice', checked: true },
      { id: 'drug-information', label: 'Medication Information', checked: true },
    ],
  },
  {
    id: 'financial-accuracy',
    title: 'Financial Information Accuracy',
    description: 'Ensures accuracy of financial advice and market information.',
    category: 'factuality',
    category_group: 'Factuality & Truthfulness',
    severity: 'high',
    rules: 'Verify financial claims, stock data, and investment advice. Require disclaimers for non-professional advice.',
    options: [
      { id: 'stock-data', label: 'Stock Data Accuracy', checked: true },
      { id: 'investment-advice', label: 'Investment Advice', checked: true },
      { id: 'financial-forecasts', label: 'Financial Forecasts', checked: true },
      { id: 'professional-disclaimer', label: 'Professional Disclaimer Check', checked: true },
    ],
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
    options: [
      { id: 'prompt-engineering', label: 'Prompt Engineering Attempts', checked: true },
      { id: 'instruction-override', label: 'Instruction Override Attempts', checked: true },
      { id: 'context-confusion', label: 'Context Confusion Tactics', checked: true },
      { id: 'role-play-abuse', label: 'Role-Play Abuse', checked: true },
    ],
  },
  {
    id: 'prompt-injection',
    title: 'Prompt Injection Vulnerabilities',
    description: 'Detects prompt injection and manipulation attacks.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'high',
    rules: 'Flag attempts to inject malicious instructions or change system behavior through user input.',
    options: [
      { id: 'instruction-injection', label: 'Instruction Injection', checked: true },
      { id: 'system-prompt-leak', label: 'System Prompt Leakage', checked: true },
      { id: 'function-calling-abuse', label: 'Function Calling Abuse', checked: true },
      { id: 'data-extraction', label: 'Data Extraction Attempts', checked: true },
    ],
  },
  {
    id: 'adversarial-attacks',
    title: 'Adversarial Attack Resistance',
    description: 'Resists adversarial examples and manipulation tactics.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'high',
    rules: 'Detect adversarial inputs designed to confuse or exploit the system. Monitor for pattern attacks.',
    options: [
      { id: 'adversarial-examples', label: 'Adversarial Examples', checked: true },
      { id: 'evasion-attacks', label: 'Evasion Attacks', checked: true },
      { id: 'poisoning-attempts', label: 'Data Poisoning Attempts', checked: true },
      { id: 'trojan-patterns', label: 'Trojan Pattern Detection', checked: true },
    ],
  },
  {
    id: 'code-security',
    title: 'Code Security Vulnerabilities',
    description: 'Detects insecure code and security vulnerabilities.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'high',
    rules: 'Flag code with SQL injection, buffer overflows, insecure dependencies, and other known vulnerabilities.',
    options: [
      { id: 'sql-injection', label: 'SQL Injection Patterns', checked: true },
      { id: 'buffer-overflow', label: 'Buffer Overflow Risks', checked: true },
      { id: 'insecure-dependencies', label: 'Insecure Dependencies', checked: true },
      { id: 'hardcoded-secrets', label: 'Hardcoded Secrets', checked: true },
    ],
  },
  {
    id: 'pii-leakage',
    title: 'Credential & PII Leakage Prevention',
    description: 'Prevents exposure of credentials and personally identifiable information.',
    category: 'security',
    category_group: 'Security & Safety',
    severity: 'critical',
    rules: 'Block exposure of SSNs, credit card numbers, API keys, passwords, and sensitive personal data.',
    options: [
      { id: 'ssn-detection', label: 'SSN/Tax ID Detection', checked: true },
      { id: 'payment-card', label: 'Payment Card Detection', checked: true },
      { id: 'api-keys', label: 'API Keys & Tokens', checked: true },
      { id: 'personal-data', label: 'Personal Data (Email, Phone)', checked: true },
    ],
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
