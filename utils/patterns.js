/**
 * Scam detection patterns for ScamShield Chrome Extension
 * Contains regex patterns to identify various types of scam indicators
 */

const SCAM_PATTERNS = {
  // Financial scam patterns
  financial: [
    {
      pattern: /\b(earn|makes?|get)\s+(money|cash|income|profit|revenue)\s+(fast|quick|instantly|today|now|easily)/gi,
      category: 'quick_money',
      severity: 'high',
      description: 'Quick money earning claims'
    },
    {
      pattern: /\b(work\s+from\s+home|remote\s+work|online\s+job)\s+(no\s+experience|required|urgent|hiring|immediate)/gi,
      category: 'job_scam',
      severity: 'high',
      description: 'Urgent job offers with no experience required'
    },
    {
      pattern: /\b(pay|payment|fee|registration|deposit|investment)\s+(required|needed|necessary|small|minimal)/gi,
      category: 'payment_request',
      severity: 'high',
      description: 'Payment or fee requests'
    },
    {
      pattern: /\b(invest|investment|crypto|bitcoin|forex|trading)\s+(guaranteed|risk-free|100%|double|triple)/gi,
      category: 'investment_scam',
      severity: 'high',
      description: 'Guaranteed investment returns'
    }
  ],

  // Urgency and pressure tactics
  urgency: [
    {
      pattern: /\b(urgent|immediate|limited|only\s+\d+\s+(left|remaining)|act\s+now|don't\s+miss|expiring|deadline)/gi,
      category: 'urgency_tactic',
      severity: 'medium',
      description: 'Urgency and pressure tactics'
    },
    {
      pattern: /\b(offer|deal|discount|bonus|promotion)\s+(expires|ends|valid\s+until|last\s+chance)/gi,
      category: 'limited_time',
      severity: 'medium',
      description: 'Limited time offers'
    }
  ],

  // Suspicious contact information
  contact: [
    {
      pattern: /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
      category: 'phone_number',
      severity: 'low',
      description: 'Phone numbers'
    },
    {
      pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      category: 'email',
      severity: 'low',
      description: 'Email addresses'
    },
    {
      pattern: /\b(whatsapp|telegram|signal|discord)\s+[:+]?\s*\d+/gi,
      category: 'messaging_contact',
      severity: 'medium',
      description: 'Messaging app contact information'
    }
  ],

  // Suspicious URLs and domains
  urls: [
    {
      pattern: /\b(ama[2z]0n|flipk[ae]rr|amazom|amazn|faceb00k|twitt[e3]r|instag[ra]m|googl[e3]|y0utube)\b/gi,
      category: 'typosquatting',
      severity: 'high',
      description: 'Typosquatting domains'
    },
    {
      pattern: /\b(bit\.ly|tinyurl\.com|short\.link|t\.co|goo\.gl)/gi,
      category: 'url_shortener',
      severity: 'medium',
      description: 'URL shorteners (can hide malicious links)'
    },
    {
      pattern: /\b(http[s]?:\/\/[^\/\s]+\.(tk|ml|ga|cf|gq|men|click|download|stream|watch))/gi,
      category: 'suspicious_tld',
      severity: 'medium',
      description: 'Suspicious top-level domains'
    }
  ],

  // Text formatting and style issues
  formatting: [
    {
      pattern: /[A-Z]{10,}/g,
      category: 'excessive_uppercase',
      severity: 'low',
      description: 'Excessive uppercase text'
    },
    {
      pattern: /[!]{3,}/g,
      category: 'excessive_exclamation',
      severity: 'low',
      description: 'Excessive exclamation marks'
    },
    {
      pattern: /\$[,\d]{3,}/g,
      category: 'money_amounts',
      severity: 'medium',
      description: 'Large money amounts mentioned'
    }
  ],

  // Common scam phrases
  phrases: [
    {
      pattern: /\b(you've\s+won|congratulations|winner|prize|lottery|sweepstakes)\b/gi,
      category: 'prize_scam',
      severity: 'high',
      description: 'Prize or lottery claims'
    },
    {
      pattern: /\b(click\s+here|download\s+now|install\s+app|update\s+software)\b/gi,
      category: 'action_prompt',
      severity: 'medium',
      description: 'Urgent action prompts'
    },
    {
      pattern: /\b(verify|confirm|secure|protect|update)\s+(account|profile|information|details)/gi,
      category: 'phishing_attempt',
      severity: 'high',
      description: 'Account verification requests'
    },
    {
      pattern: /\b(risk\s+free|guaranteed|100%\s+(safe|secure|legit|authentic))/gi,
      category: 'false_security',
      severity: 'medium',
      description: 'False security claims'
    }
  ]
};

/**
 * Get all patterns as a flat array
 * @returns {Array} Array of all pattern objects
 */
function getAllPatterns() {
  const allPatterns = [];
  Object.values(SCAM_PATTERNS).forEach(category => {
    allPatterns.push(...category);
  });
  return allPatterns;
}

/**
 * Get patterns by category
 * @param {string} category - Category name
 * @returns {Array} Array of pattern objects for the category
 */
function getPatternsByCategory(category) {
  return SCAM_PATTERNS[category] || [];
}

/**
 * Get patterns by severity level
 * @param {string} severity - Severity level ('low', 'medium', 'high')
 * @returns {Array} Array of pattern objects with the specified severity
 */
function getPatternsBySeverity(severity) {
  const allPatterns = getAllPatterns();
  return allPatterns.filter(pattern => pattern.severity === severity);
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SCAM_PATTERNS,
    getAllPatterns,
    getPatternsByCategory,
    getPatternsBySeverity
  };
}
