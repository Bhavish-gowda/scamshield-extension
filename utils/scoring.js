/**
 * Trust score calculation for ScamShield Chrome Extension
 * Calculates trust scores based on detected scam indicators
 */

/**
 * Calculate trust score based on detected issues
 * @param {Object} data - Detection data containing found issues
 * @param {Array} data.issues - Array of detected scam indicators
 * @returns {Object} Score object with score and risk level
 */
function calculateTrustScore(data) {
  // Start with perfect score
  let score = 100;
  const issues = data.issues || [];
  
  // Remove duplicates using Sets for unique categories and severities
  const highRiskSet = new Set();
  const mediumRiskSet = new Set();
  const contextSet = new Set();
  
  // Categorize issues by severity and remove duplicates
  issues.forEach(issue => {
    switch (issue.category) {
      case 'phishing_attempt':
      case 'investment_scam':
      case 'typosquatting':
        highRiskSet.add(issue.category);
        break;
      
      case 'quick_money':
      case 'job_scam':
      case 'prize_scam':
      case 'false_security':
      case 'payment_request':
      case 'money_amounts':
        mediumRiskSet.add(issue.category);
        break;
      
      case 'urgency_tactic':
      case 'limited_time':
      case 'action_prompt':
      case 'excessive_uppercase':
      case 'excessive_exclamation':
      case 'phone_number':
      case 'email':
      case 'messaging_contact':
      case 'url_shortener':
      case 'suspicious_tld':
        contextSet.add(issue.category);
        break;
    }
  });

  // Apply deductions based on unique issues only
  // High risk → -25 each (unique)
  score -= highRiskSet.size * 25;
  
  // Medium risk → -15 each (unique)
  score -= mediumRiskSet.size * 15;
  
  // Context → -10 each (unique)
  score -= contextSet.size * 10;

  // Bonus penalties
  // If high >= 3 → -20
  if (highRiskSet.size >= 3) {
    score -= 20;
  }
  
  // If both "pay" and "job" exist → -15
  const hasPayment = issues.some(issue => 
    issue.category === 'payment_request' || 
    issue.category === 'money_amounts'
  );
  const hasJob = issues.some(issue => 
    issue.category === 'job_scam'
  );
  if (hasPayment && hasJob) {
    score -= 15;
  }

  // Clamp score between 10 and 100
  score = Math.max(10, Math.min(100, score));

  // Console logs for debugging
  console.log("Detected Issues:", issues);
  console.log("High Risk Set:", Array.from(highRiskSet));
  console.log("Medium Risk Set:", Array.from(mediumRiskSet));
  console.log("Context Set:", Array.from(contextSet));
  console.log("Final Score:", score);

  // Determine risk level based on score
  let riskLevel;
  if (score >= 80) {
    riskLevel = 'Low';
  } else if (score >= 50) {
    riskLevel = 'Medium';
  } else {
    riskLevel = 'High';
  }

  // Additional risk factors
  const riskFactors = [];
  
  if (issueCounts.scam_keywords > 2) {
    riskFactors.push('Multiple scam keywords detected');
  }
  
  if (issueCounts.suspicious_urls > 0) {
    riskFactors.push('Suspicious URLs found');
  }
  
  if (issueCounts.payment_requests > 0) {
    riskFactors.push('Payment requests detected');
  }
  
  if (issueCounts.phishing_attempts > 0) {
    riskFactors.push('Phishing attempts detected');
  }
  
  if (issueCounts.urgency_tactics > 2) {
    riskFactors.push('Excessive urgency tactics');
  }

  return {
    score: score,
    riskLevel: riskLevel,
    riskFactors: riskFactors,
    issueCounts: issueCounts,
    totalIssues: issues.length
  };
}

/**
 * Get score color based on trust score
 * @param {number} score - Trust score (0-100)
 * @returns {string} Color code
 */
function getScoreColor(score) {
  if (score >= 80) {
    return '#28a745'; // Green
  } else if (score >= 50) {
    return '#ffc107'; // Yellow
  } else {
    return '#dc3545'; // Red
  }
}

/**
 * Get risk level color
 * @param {string} riskLevel - Risk level ('Low', 'Medium', 'High')
 * @returns {string} Color code
 */
function getRiskLevelColor(riskLevel) {
  switch (riskLevel) {
    case 'Low':
      return '#28a745'; // Green
    case 'Medium':
      return '#ffc107'; // Yellow
    case 'High':
      return '#dc3545'; // Red
    default:
      return '#6c757d'; // Gray
  }
}

/**
 * Get recommendations based on risk level
 * @param {string} riskLevel - Risk level
 * @returns {Array} Array of recommendations
 */
function getRecommendations(riskLevel) {
  const recommendations = {
    Low: [
      'Page appears to be relatively safe',
      'Still exercise caution with personal information',
      'Verify any suspicious links before clicking'
    ],
    Medium: [
      'Page contains some suspicious elements',
      'Avoid providing personal or financial information',
      'Be cautious of any download requests',
      'Verify the legitimacy of the website'
    ],
    High: [
      'Page shows strong scam indicators',
      'Do not provide any personal or financial information',
      'Avoid clicking on any links or downloading files',
      'Consider leaving this page immediately',
      'Report this page if possible'
    ]
  };
  
  return recommendations[riskLevel] || recommendations.Low;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    calculateTrustScore,
    getScoreColor,
    getRiskLevelColor,
    getRecommendations
  };
}
