/**
 * Enhanced Content script for ScamShield Chrome Extension
 * Scans webpage content for scam indicators with toggle support and performance optimizations
 */
console.log("ScamShield is running");
// Global state management
const scamShieldState = {
  isEnabled: true,
  debugMode: true, // Enable debug mode for testing
  issues: [],
  scoreData: null,
  explanation: '',
  lastScanTime: null,
  isScanning: false,
  highlightedElements: new Set(),
  tooltip: null,
  scanCache: new Map(),
  performanceObserver: null,
  scanStartTime: null,
  scanEndTime: null
};

/**
 * Enhanced content script initialization with performance monitoring
 */
async function initializeContentScript() {
  console.log('🛡️ ScamShield Enhanced Content Script initializing...');
  
  try {
    // Wait for the page to fully load
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => {
        setTimeout(() => {
          if (scamShieldState.isEnabled) {
            scanPage();
          }
        }, 2000); // Delay to allow dynamic content to load
      });
    } else {
      setTimeout(() => {
        if (scamShieldState.isEnabled) {
          scanPage();
        }
      }, 2000);
    }
    
    // Set up enhanced message listener
    setupMessageListener();
    
    // Monitor page changes with performance optimization
    setupPerformanceObserver();
    
    // Create tooltip element
    createTooltip();
    
    console.log('✅ ScamShield content script initialized successfully');
    
  } catch (error) {
    console.error('❌ Error initializing content script:', error);
  }
}

/**
 * Enhanced message listener with toggle support
 */
function setupMessageListener() {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('📨 Content script received message:', message.action);
    
    switch (message.action) {
      case 'scanPage':
        if (message.isEnabled !== undefined) {
          scamShieldState.isEnabled = message.isEnabled;
        }
        scanPage().then(result => {
          sendResponse(result);
        }).catch(error => {
          console.error('❌ Scan error:', error);
          sendResponse({ error: error.message });
        });
        return true; // Keep the message channel open for async response
        
      case 'getScanData':
        sendResponse({
          issues: scamShieldState.issues,
          scoreData: scamShieldState.scoreData,
          explanation: scamShieldState.explanation,
          lastScanTime: scamShieldState.lastScanTime,
          url: window.location.href,
          title: document.title
        });
        break;
        
      case 'toggleHighlights':
        toggleHighlights();
        sendResponse({ success: true });
        break;
        
      case 'toggleScanning':
        scamShieldState.isEnabled = message.isEnabled;
        if (!message.isEnabled) {
          clearHighlights();
        } else {
          scanPage();
        }
        sendResponse({ success: true });
        break;
        
      default:
        console.warn('⚠️ Unknown message action:', message.action);
        sendResponse({ error: 'Unknown action' });
    }
  });
}

/**
 * Debug logging function
 */
function debugLog(message, data = null) {
  if (scamShieldState.debugMode) {
    console.log(`[SCAMSHIELD DEBUG] ${message}`, data || '');
  }
}

/**
 * Enhanced page scanning with performance optimizations and debug mode
 */
async function scanPage() {
  if (!scamShieldState.isEnabled) {
    debugLog('🔴 Scanning is disabled');
    return { issues: [], scoreData: null, explanation: 'Scanning is disabled' };
  }
  
  if (scamShieldState.isScanning) {
    debugLog('⏳ Scan already in progress');
    return {
      issues: scamShieldState.issues,
      scoreData: scamShieldState.scoreData,
      explanation: scamShieldState.explanation
    };
  }
  
  scamShieldState.isScanning = true;
  scamShieldState.scanStartTime = performance.now();
  debugLog('🔍 Starting enhanced page scan...');
  
  try {
    // Clear previous highlights smoothly
    await clearHighlightsSmooth();
    
    // Get page text content with caching
    const textExtractionStart = performance.now();
    const pageText = getPageTextOptimized();
    const textExtractionTime = performance.now() - textExtractionStart;
    debugLog(`📝 Text extraction completed in ${textExtractionTime.toFixed(2)}ms`, { textLength: pageText.length });
    
    // Detect scam indicators with caching
    const detectionStart = performance.now();
    const detectedIssues = await detectScamIndicatorsOptimized(pageText);
    const detectionTime = performance.now() - detectionStart;
    debugLog(`🔍 Pattern detection completed in ${detectionTime.toFixed(2)}ms`, { issuesFound: detectedIssues.length });
    
    // Log detected issues in detail
    debugLog('📋 Detected Issues:', detectedIssues);
    
    // Highlight detected issues with smooth animations
    const highlightingStart = performance.now();
    await highlightIssuesSmooth(detectedIssues);
    const highlightingTime = performance.now() - highlightingStart;
    debugLog(`🎨 Highlighting completed in ${highlightingTime.toFixed(2)}ms`);
    
    // Calculate trust score
    const scoreData = calculateTrustScore({ issues: detectedIssues });
    debugLog('📊 Trust Score Calculated:', scoreData);
    
    // Generate explanation
    const explanation = generateExplanation({ 
      issues: detectedIssues, 
      scoreData: scoreData 
    });
    debugLog('📝 Explanation Generated:', explanation);
    
    // Update state
    scamShieldState.issues = detectedIssues;
    scamShieldState.scoreData = scoreData;
    scamShieldState.explanation = explanation;
    scamShieldState.lastScanTime = new Date().toISOString();
    scamShieldState.isScanning = false;
    scamShieldState.scanEndTime = performance.now();
    
    const totalScanTime = scamShieldState.scanEndTime - scamShieldState.scanStartTime;
    debugLog(`✅ Enhanced scan completed in ${totalScanTime.toFixed(2)}ms`, {
      textExtraction: textExtractionTime.toFixed(2),
      detection: detectionTime.toFixed(2),
      highlighting: highlightingTime.toFixed(2),
      totalIssues: detectedIssues.length,
      trustScore: scoreData.score
    });
    
    // Store data in chrome storage
    const scanData = {
      issues: detectedIssues,
      scoreData: scoreData,
      explanation: explanation,
      lastScanTime: scamShieldState.lastScanTime,
      url: window.location.href,
      title: document.title
    };
    
    chrome.storage.local.set({ 
      'scamShield_currentPage': scanData 
    });
    
    return scanData;
    
  } catch (error) {
    console.error('❌ Error during enhanced scan:', error);
    debugLog('❌ Scan Error:', error);
    scamShieldState.isScanning = false;
    return {
      issues: scamShieldState.issues,
      scoreData: scamShieldState.scoreData,
      explanation: `Scan error: ${error.message}`
    };
  }
}

/**
 * Optimized page text extraction with caching and performance monitoring
 */
function getPageTextOptimized() {
  const startTime = performance.now();
  
  const cacheKey = `${window.location.href}_${document.body?.innerText?.length || 0}`;
  
  if (scamShieldState.scanCache.has(cacheKey)) {
    debugLog('📋 Using cached page text');
    return scamShieldState.scanCache.get(cacheKey);
  }
  
  // Handle empty pages
  if (!document.body) {
    debugLog('⚠️ Empty page detected');
    return '';
  }
  
  // Handle very large pages - limit text extraction
  const bodyText = document.body.innerText || '';
  if (bodyText.length > 100000) { // 100k characters limit
    debugLog('⚠️ Very large page detected, limiting text extraction');
    return bodyText.substring(0, 100000);
  }
  
  const contentSelectors = [
    'main', 'article', '[role="main"]',
    '.content', '.post-content', '.article-content',
    'h1, h2, h3, h4, h5, h6', 'p'
  ];
  
  let text = '';
  let processedElements = 0;
  
  // Use more efficient DOM traversal
  contentSelectors.forEach(selector => {
    try {
      const elements = document.querySelectorAll(selector);
      elements.forEach(element => {
        if (shouldProcessElement(element)) {
          text += element.textContent + ' ';
          processedElements++;
        }
      });
    } catch (error) {
      console.warn('⚠️ Error selecting elements:', selector, error);
    }
  });
  
  // Cache the result
  scamShieldState.scanCache.set(cacheKey, text);
  
  // Limit cache size to prevent memory leaks
  if (scamShieldState.scanCache.size > 10) {
    const firstKey = scamShieldState.scanCache.keys().next().value;
    scamShieldState.scanCache.delete(firstKey);
  }
  
  const extractionTime = performance.now() - startTime;
  debugLog(`📝 Text extraction completed`, {
    textLength: text.length,
    processedElements,
    extractionTime: extractionTime.toFixed(2),
    cacheSize: scamShieldState.scanCache.size
  });
  
  return text;
}

/**
 * Check if element should be processed
 */
function shouldProcessElement(element) {
  if (!element) return false;
  
  const tagName = element.tagName?.toUpperCase();
  const style = window.getComputedStyle(element);
  
  // Skip hidden elements
  if (style.display === 'none' || 
      style.visibility === 'hidden' || 
      style.opacity === '0') {
    return false;
  }
  
  // Skip script and style elements
  if (tagName === 'SCRIPT' || 
      tagName === 'STYLE' || 
      tagName === 'NOSCRIPT') {
    return false;
  }
  
  return true;
}

/**
 * Optimized scam detection with caching
 */
async function detectScamIndicatorsOptimized(text) {
  const cacheKey = `scan_${text.substring(0, 100)}_${text.length}`;
  
  if (scamShieldState.scanCache.has(cacheKey)) {
    console.log('🔍 Using cached scan results');
    return scamShieldState.scanCache.get(cacheKey);
  }
  
  const detectedIssues = [];
  const patterns = await loadScamPatterns();
  
  patterns.forEach(patternObj => {
    try {
      const matches = text.match(patternObj.pattern);
      if (matches && matches.length > 0) {
        detectedIssues.push({
          category: patternObj.category,
          severity: patternObj.severity,
          description: patternObj.description,
          matches: matches.slice(0, 5), // Limit matches to avoid spam
          count: matches.length,
          pattern: patternObj.pattern.toString()
        });
      }
    } catch (error) {
      console.warn('⚠️ Error applying pattern:', patternObj, error);
    }
  });
  
  // Cache the result
  scamShieldState.scanCache.set(cacheKey, detectedIssues);
  
  return detectedIssues;
}

/**
 * Smooth highlighting with animations and tooltips
 */
async function highlightIssuesSmooth(issues) {
  if (!scamShieldState.isEnabled || issues.length === 0) return;
  
  console.log('🎨 Starting smooth highlighting...');
  
  const highlightedElements = new Set();
  
  // Process issues in batches to avoid blocking UI
  const batchSize = 5;
  for (let i = 0; i < issues.length; i += batchSize) {
    const batch = issues.slice(i, i + batchSize);
    
    batch.forEach(issue => {
      if (issue.matches && issue.matches.length > 0) {
        issue.matches.slice(0, 3).forEach(match => {
          const elements = highlightTextSmooth(match, issue.severity, issue.description);
          elements.forEach(el => highlightedElements.add(el));
        });
      }
    });
    
    // Small delay between batches
    await new Promise(resolve => setTimeout(resolve, 10));
  }
  
  scamShieldState.highlightedElements = highlightedElements;
  console.log(`✅ Highlighted ${highlightedElements.size} elements`);
}

/**
 * Smooth text highlighting with tooltips
 */
function highlightTextSmooth(text, severity, description) {
  const highlightedElements = [];
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: function(node) {
        const parent = node.parentElement;
        if (!parent || !shouldProcessElement(parent)) {
          return NodeFilter.FILTER_REJECT;
        }
        
        // Skip if already highlighted
        if (parent.classList?.contains('scamshield-highlight') ||
            parent.closest('.scamshield-highlight')) {
          return NodeFilter.FILTER_REJECT;
        }
        
        return NodeFilter.FILTER_ACCEPT;
      }
    }
  );
  
  const textNodes = [];
  let node;
  while (node = walker.nextNode()) {
    if (node.textContent.toLowerCase().includes(text.toLowerCase())) {
      textNodes.push(node);
    }
  }
  
  // Limit to prevent performance issues
  const maxNodes = Math.min(textNodes.length, 50);
  
  for (let i = 0; i < maxNodes; i++) {
    const textNode = textNodes[i];
    try {
      const elements = highlightTextNodeWithTooltip(textNode, text, severity, description);
      highlightedElements.push(...elements);
    } catch (error) {
      console.warn('⚠️ Error highlighting text:', error);
    }
  }
  
  return highlightedElements;
}

/**
 * Highlight text node with tooltip support
 */
function highlightTextNodeWithTooltip(textNode, searchText, severity, description) {
  const text = textNode.textContent;
  const regex = new RegExp(`(${searchText})`, 'gi');
  const matches = text.match(regex);
  
  if (!matches || matches.length === 0) return [];
  
  const wrapper = document.createElement('span');
  wrapper.className = `scamshield-highlight scamshield-${severity}`;
  wrapper.style.cssText = getHighlightStyle(severity);
  wrapper.setAttribute('data-tooltip', description);
  wrapper.setAttribute('data-severity', severity);
  
  // Add event listeners for tooltip
  wrapper.addEventListener('mouseenter', showTooltip);
  wrapper.addEventListener('mouseleave', hideTooltip);
  wrapper.addEventListener('click', (e) => {
    e.preventDefault();
    showTooltip(e);
  });
  
  // Create highlighted content
  const highlightedText = text.replace(regex, '<mark class="scamshield-mark">$1</mark>');
  
  // Create temporary element
  const temp = document.createElement('div');
  temp.innerHTML = highlightedText;
  
  const elements = [];
  
  // Replace text node with highlighted content
  const parent = textNode.parentElement;
  const fragment = document.createDocumentFragment();
  
  while (temp.firstChild) {
    const child = temp.firstChild;
    if (child.classList?.contains('scamshield-mark')) {
      const highlightSpan = wrapper.cloneNode(false);
      highlightSpan.textContent = child.textContent;
      fragment.appendChild(highlightSpan);
      elements.push(highlightSpan);
    } else {
      fragment.appendChild(child);
    }
  }
  
  parent.replaceChild(fragment, textNode);
  
  return elements;
}

/**
 * Create tooltip element
 */
function createTooltip() {
  if (scamShieldState.tooltip) return;
  
  scamShieldState.tooltip = document.createElement('div');
  scamShieldState.tooltip.className = 'scamshield-tooltip';
  scamShieldState.tooltip.style.cssText = `
    position: absolute;
    background: #1e293b;
    color: white;
    padding: 8px 12px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 500;
    z-index: 10000;
    max-width: 250px;
    word-wrap: break-word;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.2s ease;
    line-height: 1.4;
  `;
  
  document.body.appendChild(scamShieldState.tooltip);
}

/**
 * Show tooltip
 */
function showTooltip(event) {
  if (!scamShieldState.tooltip) return;
  
  const element = event.target.closest('.scamshield-highlight');
  if (!element) return;
  
  const tooltip = scamShieldState.tooltip;
  const description = element.getAttribute('data-tooltip');
  const severity = element.getAttribute('data-severity');
  
  tooltip.innerHTML = `
    <div style="font-weight: 600; margin-bottom: 4px; color: ${getSeverityColor(severity)};">
      ${severity.toUpperCase()} RISK
    </div>
    <div>${description}</div>
  `;
  
  // Position tooltip
  const rect = element.getBoundingClientRect();
  const tooltipRect = tooltip.getBoundingClientRect();
  
  let left = rect.left + (rect.width / 2) - (tooltipRect.width / 2);
  let top = rect.top - tooltipRect.height - 8;
  
  // Adjust if tooltip goes off screen
  if (left < 10) left = 10;
  if (left + tooltipRect.width > window.innerWidth - 10) {
    left = window.innerWidth - tooltipRect.width - 10;
  }
  if (top < 10) {
    top = rect.bottom + 8;
  }
  
  tooltip.style.left = `${left + window.scrollX}px`;
  tooltip.style.top = `${top + window.scrollY}px`;
  tooltip.style.opacity = '1';
}

/**
 * Hide tooltip
 */
function hideTooltip() {
  if (scamShieldState.tooltip) {
    scamShieldState.tooltip.style.opacity = '0';
  }
}

/**
 * Get severity color
 */
function getSeverityColor(severity) {
  const colors = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#22c55e'
  };
  return colors[severity] || '#64748b';
}

/**
 * Get highlight style with smooth transitions
 */
function getHighlightStyle(severity) {
  const styles = {
    high: `
      background-color: #fee2e2 !important;
      color: #991b1b !important;
      padding: 2px 4px !important;
      border-radius: 4px !important;
      font-weight: 600 !important;
      border: 1px solid #fecaca !important;
      transition: all 0.3s ease !important;
      cursor: help !important;
      position: relative !important;
    `,
    medium: `
      background-color: #fef3c7 !important;
      color: #92400e !important;
      padding: 2px 4px !important;
      border-radius: 4px !important;
      font-weight: 500 !important;
      border: 1px solid #fde68a !important;
      transition: all 0.3s ease !important;
      cursor: help !important;
      position: relative !important;
    `,
    low: `
      background-color: #dcfce7 !important;
      color: #166534 !important;
      padding: 2px 4px !important;
      border-radius: 4px !important;
      font-weight: 500 !important;
      border: 1px solid #bbf7d0 !important;
      transition: all 0.3s ease !important;
      cursor: help !important;
      position: relative !important;
    `
  };
  
  return styles[severity] || styles.low;
}

/**
 * Smooth highlight clearing
 */
async function clearHighlightsSmooth() {
  console.log('🧹 Clearing highlights smoothly...');
  
  const highlights = document.querySelectorAll('.scamshield-highlight');
  
  // Add fade-out animation
  highlights.forEach(element => {
    element.style.transition = 'opacity 0.3s ease';
    element.style.opacity = '0';
  });
  
  // Wait for animation then remove
  await new Promise(resolve => setTimeout(resolve, 300));
  
  highlights.forEach(element => {
    try {
      const parent = element.parentElement;
      if (parent) {
        // Replace with text content
        parent.replaceChild(document.createTextNode(element.textContent), element);
        parent.normalize();
      }
    } catch (error) {
      console.warn('⚠️ Error clearing highlight:', error);
    }
  });
  
  scamShieldState.highlightedElements.clear();
  hideTooltip();
}

/**
 * Toggle highlights visibility
 */
function toggleHighlights() {
  const highlights = document.querySelectorAll('.scamshield-highlight');
  const isVisible = highlights.length > 0 && highlights[0].style.display !== 'none';
  
  highlights.forEach(element => {
    element.style.display = isVisible ? 'none' : '';
  });
  
  console.log(`👁️ Highlights ${isVisible ? 'hidden' : 'shown'}`);
}

/**
 * Performance observer for dynamic content
 */
function setupPerformanceObserver() {
  if (!window.PerformanceObserver) return;
  
  try {
    scamShieldState.performanceObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      let shouldRescan = false;
      
      entries.forEach(entry => {
        if (entry.entryType === 'measure' && 
            entry.name.includes('scamshield-rescan')) {
          shouldRescan = true;
        }
      });
      
      if (shouldRescan && !scamShieldState.isScanning && scamShieldState.isEnabled) {
        console.log('🔄 Dynamic content detected, rescanning...');
        setTimeout(scanPage, 1000);
      }
    });
    
    scamShieldState.performanceObserver.observe({ entryTypes: ['measure'] });
  } catch (error) {
    console.warn('⚠️ Performance Observer not available:', error);
  }
  
  // Fallback: Mutation observer for significant changes
  const observer = new MutationObserver((mutations) => {
    let significantChange = false;
    
    mutations.forEach((mutation) => {
      if (mutation.type === 'childList' && 
          mutation.addedNodes.length > 5) {
        significantChange = true;
      }
    });
    
    if (significantChange && !scamShieldState.isScanning && scamShieldState.isEnabled) {
      console.log('🔄 Significant page change detected');
      setTimeout(scanPage, 2000);
    }
  });
  
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: false
  });
}

/**
 * Load scam patterns (simplified version for content script)
 */
async function loadScamPatterns() {
  return [
    // Financial scams
    {
      pattern: /\b(earn|makes?|get)\s+(money|cash|income|profit)\s+(fast|quick|instantly|today|now|easily)/gi,
      category: 'quick_money',
      severity: 'high',
      description: 'Quick money earning claims - often used in scams'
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
      description: 'Payment or fee requests - major red flag'
    },
    {
      pattern: /\b(invest|investment|crypto|bitcoin|forex|trading)\s+(guaranteed|risk-free|100%|double|triple)/gi,
      category: 'investment_scam',
      severity: 'high',
      description: 'Guaranteed investment returns - unrealistic promises'
    },
    
    // Urgency tactics
    {
      pattern: /\b(urgent|immediate|limited|only\s+\d+\s+(left|remaining)|act\s+now|don't\s+miss|expiring|deadline)/gi,
      category: 'urgency_tactic',
      severity: 'medium',
      description: 'Urgency and pressure tactics'
    },
    
    // Suspicious URLs
    {
      pattern: /\b(ama[2z]0n|flipk[ae]rr|amazom|amazn|faceb00k|twitt[e3]r|instag[ra]m|googl[e3]|y0utube)\b/gi,
      category: 'typosquatting',
      severity: 'high',
      description: 'Typosquatting - fake versions of legitimate websites'
    },
    
    // Contact information
    {
      pattern: /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
      category: 'phone_number',
      severity: 'low',
      description: 'Phone number - verify legitimacy before calling'
    },
    {
      pattern: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
      category: 'email',
      severity: 'low',
      description: 'Email address - be cautious of unsolicited contacts'
    },
    
    // Common scam phrases
    {
      pattern: /\b(you've\s+won|congratulations|winner|prize|lottery|sweepstakes)\b/gi,
      category: 'prize_scam',
      severity: 'high',
      description: 'Prize or lottery claims - classic scam tactic'
    },
    {
      pattern: /\b(click\s+here|download\s+now|install\s+app|update\s+software)\b/gi,
      category: 'action_prompt',
      severity: 'medium',
      description: 'Urgent action prompts - verify before clicking'
    },
    {
      pattern: /\b(verify|confirm|secure|protect|update)\s+(account|profile|information|details)/gi,
      category: 'phishing_attempt',
      severity: 'high',
      description: 'Account verification requests - potential phishing'
    }
  ];
}

// Simplified utility functions
function calculateTrustScore(data) {
  let score = 100;
  const issues = data.issues || [];
  
  issues.forEach(issue => {
    switch (issue.severity) {
      case 'high':
        score -= 20;
        break;
      case 'medium':
        score -= 10;
        break;
      case 'low':
        score -= 5;
        break;
    }
  });
  
  score = Math.max(0, score);
  
  let riskLevel;
  if (score >= 80) {
    riskLevel = 'Low';
  } else if (score >= 50) {
    riskLevel = 'Medium';
  } else {
    riskLevel = 'High';
  }
  
  return {
    score: score,
    riskLevel: riskLevel,
    totalIssues: issues.length
  };
}

function generateExplanation(data) {
  const issues = data.issues || [];
  const scoreData = data.scoreData || {};
  
  if (issues.length === 0) {
    return "This page appears to be safe with no obvious scam indicators detected.";
  }
  
  let explanation = `This page contains ${issues.length} potential scam indicator${issues.length > 1 ? 's' : ''}. `;
  
  const highRiskIssues = issues.filter(issue => issue.severity === 'high').length;
  const mediumRiskIssues = issues.filter(issue => issue.severity === 'medium').length;
  
  if (highRiskIssues > 0) {
    explanation += `Found ${highRiskIssues} high-risk indicator${highRiskIssues > 1 ? 's' : ''}. `;
  }
  
  if (mediumRiskIssues > 0) {
    explanation += `Found ${mediumRiskIssues} medium-risk indicator${mediumRiskIssues > 1 ? 's' : ''}. `;
  }
  
  explanation += `Trust Score: ${scoreData.score}/100 (${scoreData.riskLevel} Risk).`;
  
  return explanation;
}

// Initialize the content script
initializeContentScript();
