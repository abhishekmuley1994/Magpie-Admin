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

  // Observability Group
  {
    id: 'request-tracing',
    title: 'Request-Level Tracing',
    description: 'Complete conversation context with full request/response pairs, timing, and token metrics.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'medium',
    rules: 'Capture complete conversation context including multi-turn threading, system prompts, user metadata, and unique trace IDs for debugging. You cannot debug what you cannot see.',
    options: [
      { id: 'full-request-response', label: 'Full Request/Response Pairs with Timestamps', checked: true },
      { id: 'conversation-threading', label: 'Multi-turn Conversation Threading', checked: true },
      { id: 'system-prompt-context', label: 'System Prompts & Context Injections', checked: true },
      { id: 'user-metadata', label: 'User Metadata (ID, Session, Location, Device)', checked: true },
      { id: 'model-version-config', label: 'Model Version & Configuration', checked: true },
      { id: 'trace-ids', label: 'Unique Trace IDs for Debugging', checked: true },
    ],
  },
  {
    id: 'token-granularity',
    title: 'Token-Level Granularity',
    description: 'Detailed token usage metrics including counts, generation rates, and context utilization.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'low',
    rules: 'Track input/output token counts, generation rates, context window utilization, and truncation events for optimization.',
    options: [
      { id: 'input-token-count', label: 'Input Token Count & Breakdown', checked: true },
      { id: 'output-token-count', label: 'Output Token Count & Metrics', checked: true },
      { id: 'token-per-second', label: 'Token-per-Second Generation Rate', checked: true },
      { id: 'context-utilization', label: 'Context Window Utilization (%)', checked: true },
      { id: 'truncation-events', label: 'Truncation Events & Locations', checked: true },
      { id: 'estimated-vs-actual', label: 'Estimated vs Actual Token Usage', checked: true },
    ],
  },
  {
    id: 'timing-breakdowns',
    title: 'Timing Breakdowns',
    description: 'Comprehensive latency metrics from first token to end-to-end user experience.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'medium',
    rules: 'Measure time to first token, total generation time, network latency, governance evaluation time, and queue wait time.',
    options: [
      { id: 'ttft', label: 'Time to First Token (TTFT)', checked: true },
      { id: 'total-generation-time', label: 'Total Generation Time', checked: true },
      { id: 'network-latency', label: 'Network Latency', checked: true },
      { id: 'governance-eval-time', label: 'Governance Evaluation Time', checked: true },
      { id: 'queue-wait-time', label: 'Queue Wait Time', checked: true },
      { id: 'e2e-latency', label: 'End-to-End User Latency', checked: true },
    ],
  },
  {
    id: 'quality-metrics',
    title: 'Model Quality Metrics',
    description: 'Track response quality including coherence, relevance, and user satisfaction.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'high',
    rules: 'Measure response coherence, query relevance, instruction following, hallucination frequency, and user feedback ratings.',
    options: [
      { id: 'coherence-scores', label: 'Response Coherence Scores', checked: true },
      { id: 'query-relevance', label: 'Relevance to User Query', checked: true },
      { id: 'instruction-accuracy', label: 'Instruction Following Accuracy', checked: true },
      { id: 'hallucination-frequency', label: 'Hallucination Frequency', checked: true },
      { id: 'citation-accuracy', label: 'Citation Accuracy (when required)', checked: true },
      { id: 'user-satisfaction', label: 'User Satisfaction Ratings', checked: true },
    ],
  },
  {
    id: 'reliability-tracking',
    title: 'Reliability Tracking',
    description: 'Monitor request success rates, errors, timeouts, and model availability.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'high',
    rules: 'Track request success rate, error types, timeout patterns, rate limits, uptime, and fallback triggers.',
    options: [
      { id: 'request-success-rate', label: 'Request Success Rate', checked: true },
      { id: 'error-types-frequency', label: 'Error Types & Frequency', checked: true },
      { id: 'timeout-patterns', label: 'Timeout Patterns', checked: true },
      { id: 'rate-limit-hits', label: 'Rate Limit Hits', checked: true },
      { id: 'model-availability', label: 'Model Availability/Uptime', checked: true },
      { id: 'fallback-trigger-rate', label: 'Fallback Trigger Rate', checked: true },
    ],
  },
  {
    id: 'comparative-analysis',
    title: 'Comparative Analysis',
    description: 'A/B test models, compare prompts, and benchmark against baselines.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'medium',
    rules: 'Enable A/B testing of different models and prompts. Track performance trends and compare providers.',
    options: [
      { id: 'ab-test-models', label: 'A/B Test Different Models', checked: true },
      { id: 'compare-prompts', label: 'Compare Prompt Templates', checked: true },
      { id: 'benchmark-baselines', label: 'Benchmark Against Baselines', checked: true },
      { id: 'version-trends', label: 'Model Version Performance Trends', checked: true },
      { id: 'provider-comparison', label: 'Provider Reliability Comparison', checked: true },
    ],
  },
  {
    id: 'realtime-cost-tracking',
    title: 'Real-Time Cost Tracking',
    description: 'Track costs per request, spending trends, budget utilization, and anomaly detection.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'high',
    rules: 'Monitor cost per request by model/feature/user. Track daily/weekly/monthly spend trends and budget forecasts.',
    options: [
      { id: 'cost-per-request', label: 'Cost per Request (by Model, Feature, User)', checked: true },
      { id: 'spend-trends', label: 'Daily/Weekly/Monthly Spend Trends', checked: true },
      { id: 'budget-utilization', label: 'Budget Utilization & Forecasts', checked: true },
      { id: 'cost-anomaly-detection', label: 'Cost Anomaly Detection', checked: true },
      { id: 'provider-price-comparison', label: 'Provider Price Comparison', checked: true },
    ],
  },
  {
    id: 'resource-optimization',
    title: 'Resource Optimization',
    description: 'Optimize token efficiency, cache usage, and identify redundant requests.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'medium',
    rules: 'Track token efficiency, cache hit rates, redundant requests, oversized contexts, and model selection optimization.',
    options: [
      { id: 'token-efficiency', label: 'Token Efficiency Metrics', checked: true },
      { id: 'cache-hit-rates', label: 'Cache Hit Rates', checked: true },
      { id: 'redundant-requests', label: 'Redundant Request Detection', checked: true },
      { id: 'oversized-context', label: 'Oversized Context Identification', checked: true },
      { id: 'model-selection-opt', label: 'Model Selection Optimization', checked: true },
    ],
  },
  {
    id: 'roi-measurement',
    title: 'ROI Measurement',
    description: 'Measure return on investment including cost per interaction and revenue attribution.',
    category: 'observability',
    category_group: 'Observability',
    severity: 'medium',
    rules: 'Calculate cost per successful interaction, revenue attribution, customer acquisition cost impact, and governance savings.',
    options: [
      { id: 'cost-per-interaction', label: 'Cost per Successful Interaction', checked: true },
      { id: 'revenue-attribution', label: 'Revenue Attribution per Feature', checked: true },
      { id: 'cac-impact', label: 'Customer Acquisition Cost Impact', checked: true },
      { id: 'ticket-deflection', label: 'Support Ticket Deflection Value', checked: true },
      { id: 'governance-savings', label: 'Governance Cost vs Savings', checked: true },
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
