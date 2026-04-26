/**
 * Explanation generator for ScamShield Chrome Extension
 * Generates human-readable explanations for detected scam indicators
 */

/**
 * Generate human-readable explanation for detected issues
 * @param {Object} data - Detection data with issues and score
 * @param {Array} data.issues - Array of detected scam indicators
 * @param {Object} data.scoreData - Score calculation result
 * @returns {string} Human-readable explanation
 */
function generateExplanation(data) {
  const issues = data.issues || [];
  const scoreData = data.scoreData || {};
  
  if (issues.length === 0) {
    return "This page appears to be safe with no obvious scam indicators detected.";
  }

  let explanation = `This page contains ${issues.length} potential scam indicator${issues.length > 1 ? 's' : ''}. `;
  
  // Group issues by category for better explanation
  const categorizedIssues = {};
  issues.forEach(issue => {
    if (!categorizedIssues[issue.category]) {
      categorizedIssues[issue.category] = [];
    }
    categorizedIssues[issue.category].push(issue);
  });

  // Build detailed explanation
  const explanations = [];
  
  // Explain each category of issues
  Object.entries(categorizedIssues).forEach(([category, categoryIssues]) => {
    const explanationText = getCategoryExplanation(category, categoryIssues);
    if (explanationText) {
      explanations.push(explanationText);
    }
  });

  // Add risk level explanation
  const riskLevelExplanation = getRiskLevelExplanation(scoreData.riskLevel);
  if (riskLevelExplanation) {
    explanations.push(riskLevelExplanation);
  }

  // Combine all explanations
  explanation += explanations.join(' ');
  
  return explanation;
}

/**
 * Get explanation for a specific category of issues
 * @param {string} category - Issue category
 * @param {Array} issues - Array of issues in this category
 * @returns {string} Explanation for this category
 */
function getCategoryExplanation(category, issues) {
  const count = issues.length;
  const examples = issues.slice(0, 2).map(issue => 
    issue.matches ? issue.matches.slice(0, 1).join(', ') : ''
  ).filter(Boolean).join(', ');

  switch (category) {
    case 'quick_money':
      return `Found ${count} quick money claim${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, which are common in job and investment scams.`;
    
    case 'job_scam':
      return `Detected ${count} urgent job offer${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, often used in employment scams.`;
    
    case 'payment_request':
      return `Identified ${count} payment or fee request${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, a major red flag for potential scams.`;
    
    case 'investment_scam':
      return `Found ${count} guaranteed investment claim${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, commonly used in financial fraud.`;
    
    case 'urgency_tactic':
      return `Detected ${count} urgency tactic${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, designed to pressure you into quick decisions.`;
    
    case 'limited_time':
      return `Found ${count} limited-time offer${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, creating false urgency.`;
    
    case 'typosquatting':
      return `Discovered ${count} suspicious URL${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''} that mimic legitimate websites.`;
    
    case 'url_shortener':
      return `Found ${count} URL shortener${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, which can hide malicious destinations.`;
    
    case 'suspicious_tld':
      return `Identified ${count} suspicious domain${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''} often used for scam websites.`;
    
    case 'excessive_uppercase':
      return `Noticed ${count} instance${count > 1 ? 's' : ''} of excessive uppercase text, commonly used in spam messages.`;
    
    case 'excessive_exclamation':
      return `Found ${count} instance${count > 1 ? 's' : ''} of excessive punctuation, typical of scam communications.`;
    
    case 'money_amounts':
      return `Detected ${count} large money amount${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, often used to entice victims.`;
    
    case 'prize_scam':
      return `Found ${count} prize or lottery claim${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, classic scam tactics.`;
    
    case 'action_prompt':
      return `Identified ${count} urgent action prompt${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, pressuring immediate response.`;
    
    case 'phishing_attempt':
      return `Detected ${count} phishing attempt${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, trying to steal your account information.`;
    
    case 'false_security':
      return `Found ${count} false security claim${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, attempting to build false trust.`;
    
    case 'phone_number':
      return `Found ${count} phone number${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, which may lead to scam calls.`;
    
    case 'email':
      return `Detected ${count} email address${count > 1 ? 'es' : ''}${examples ? ' like "' + examples + '"' : ''}, potentially for phishing.`;
    
    case 'messaging_contact':
      return `Found ${count} messaging contact${count > 1 ? 's' : ''}${examples ? ' like "' + examples + '"' : ''}, often used for scam communication.`;
    
    default:
      return `Detected ${count} suspicious element${count > 1 ? 's' : ''} in category "${category}".`;
  }
}

/**
 * Get risk level explanation
 * @param {string} riskLevel - Risk level ('Low', 'Medium', 'High')
 * @returns {string} Risk level explanation
 */
function getRiskLevelExplanation(riskLevel) {
  switch (riskLevel) {
    case 'Low':
      return "The overall risk level is low, but remain cautious with personal information.";
    case 'Medium':
      return "This page shows moderate risk indicators. Exercise caution and verify before sharing information.";
    case 'High':
      return "This page exhibits high-risk characteristics typical of scams. Avoid providing any information or clicking links.";
    default:
      return "";
  }
}

/**
 * Generate a summary of detected issues
 * @param {Object} data - Detection data
 * @returns {string} Brief summary
 */
function generateSummary(data) {
  const issues = data.issues || [];
  const scoreData = data.scoreData || {};
  
  if (issues.length === 0) {
    return "✅ Safe: No scam indicators detected";
  }

  const highRiskIssues = issues.filter(issue => issue.severity === 'high').length;
  const mediumRiskIssues = issues.filter(issue => issue.severity === 'medium').length;
  const lowRiskIssues = issues.filter(issue => issue.severity === 'low').length;

  let summary = `⚠️ ${scoreData.riskLevel} Risk: `;
  
  if (highRiskIssues > 0) {
    summary += `${highRiskIssues} high-risk${highRiskIssues > 1 ? ' issues' : ' issue'}`;
  }
  
  if (mediumRiskIssues > 0) {
    if (highRiskIssues > 0) summary += ', ';
    summary += `${mediumRiskIssues} medium-risk${mediumRiskIssues > 1 ? ' issues' : ' issue'}`;
  }
  
  if (lowRiskIssues > 0) {
    if (highRiskIssues > 0 || mediumRiskIssues > 0) summary += ', ';
    summary += `${lowRiskIssues} low-risk${lowRiskIssues > 1 ? ' issues' : ' issue'}`;
  }
  
  summary += ` detected. Trust Score: ${scoreData.score}/100`;
  
  return summary;
}

/**
 * Get specific recommendations based on detected issues
 * @param {Object} data - Detection data
 * @returns {Array} Array of specific recommendations
 */
function getSpecificRecommendations(data) {
  const issues = data.issues || [];
  const recommendations = [];
  
  // Check for specific types of issues and provide targeted advice
  const hasPaymentRequests = issues.some(issue => 
    ['payment_request', 'money_amounts'].includes(issue.category)
  );
  
  const hasPhishing = issues.some(issue => 
    issue.category === 'phishing_attempt'
  );
  
  const hasSuspiciousUrls = issues.some(issue => 
    ['typosquatting', 'url_shortener', 'suspicious_tld'].includes(issue.category)
  );
  
  const hasUrgency = issues.some(issue => 
    ['urgency_tactic', 'limited_time', 'action_prompt'].includes(issue.category)
  );
  
  if (hasPaymentRequests) {
    recommendations.push("❌ Never send money or provide payment details to unverified sources");
  }
  
  if (hasPhishing) {
    recommendations.push("🔒 Verify website URLs directly instead of clicking links in messages");
  }
  
  if (hasSuspiciousUrls) {
    recommendations.push("🔍 Double-check website URLs for typos before entering information");
  }
  
  if (hasUrgency) {
    recommendations.push("⏰ Take time to verify offers - legitimate businesses don't pressure you");
  }
  
  if (issues.length > 5) {
    recommendations.push("🚨 Multiple red flags detected - consider leaving this page immediately");
  }
  
  return recommendations;
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    generateExplanation,
    generateSummary,
    getSpecificRecommendations,
    getRiskLevelExplanation
  };
}
