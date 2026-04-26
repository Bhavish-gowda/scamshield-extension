/**
 * Background service worker for ScamShield Chrome Extension
 * Manages extension lifecycle and triggers page scans
 */

// Extension state
let extensionState = {
  isEnabled: true,
  lastScanTime: null,
  scanHistory: [],
  settings: {
    autoScan: true,
    showHighlights: true,
    notifications: true,
    scanDelay: 2000
  }
};

/**
 * Initialize the background service worker
 */
chrome.runtime.onInstalled.addListener((details) => {
  console.log('ScamShield installed:', details);
  
  // Set default settings
  chrome.storage.local.set({ 
    'scamShield_settings': extensionState.settings,
    'scamShield_enabled': extensionState.isEnabled
  });
  
  // Initialize extension state
  initializeExtension();
});

/**
 * Initialize extension settings and listeners
 */
function initializeExtension() {
  // Load saved settings
  chrome.storage.local.get(['scamShield_settings', 'scamShield_enabled'], (result) => {
    if (result.scamShield_settings) {
      extensionState.settings = { ...extensionState.settings, ...result.scamShield_settings };
    }
    if (result.scamShield_enabled !== undefined) {
      extensionState.isEnabled = result.scamShield_enabled;
    }
  });
  
  // Set up tab listeners
  setupTabListeners();
  
  // Set up message listeners
  setupMessageListeners();
  
  // Set up storage listeners
  setupStorageListeners();
  
  console.log('ScamShield background service worker initialized');
}

/**
 * Set up tab event listeners
 */
function setupTabListeners() {
  // Listen for tab updates
  chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    // Only scan when page is completely loaded
    if (changeInfo.status === 'complete' && tab.url) {
      // Skip chrome:// pages and other restricted URLs
      if (isScannableUrl(tab.url)) {
        console.log('Tab updated, triggering scan for:', tab.url);
        
        // Delay scan to allow dynamic content to load
        setTimeout(() => {
          triggerPageScan(tabId, tab.url);
        }, extensionState.settings.scanDelay);
      }
    }
  });
  
  // Listen for new tabs
  chrome.tabs.onCreated.addListener((tab) => {
    if (tab.url && isScannableUrl(tab.url)) {
      console.log('New tab created:', tab.url);
    }
  });
  
  // Listen for tab activation
  chrome.tabs.onActivated.addListener((activeInfo) => {
    chrome.tabs.get(activeInfo.tabId, (tab) => {
      if (tab.url && isScannableUrl(tab.url)) {
        console.log('Tab activated:', tab.url);
        
        // Check if we have recent scan data for this tab
        checkScanData(activeInfo.tabId, tab.url);
      }
    });
  });
}

/**
 * Set up message listeners
 */
function setupMessageListeners() {
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    console.log('Background received message:', message);
    
    switch (message.action) {
      case 'scanPage':
        handleScanRequest(sender.tab?.id, sender.tab?.url, sendResponse);
        return true; // Keep message channel open for async response
        
      case 'getSettings':
        sendResponse({ settings: extensionState.settings });
        break;
        
      case 'updateSettings':
        updateExtensionSettings(message.settings);
        sendResponse({ success: true });
        break;
        
      case 'toggleExtension':
        toggleExtension(message.enabled);
        sendResponse({ success: true });
        break;
        
      case 'getScanHistory':
        sendResponse({ history: extensionState.scanHistory });
        break;
        
      case 'clearScanHistory':
        clearScanHistory();
        sendResponse({ success: true });
        break;
        
      default:
        console.warn('Unknown message action:', message.action);
        sendResponse({ error: 'Unknown action' });
    }
  });
}

/**
 * Set up storage listeners
 */
function setupStorageListeners() {
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local') {
      // Handle settings changes
      if (changes.scamShield_settings) {
        extensionState.settings = { ...extensionState.settings, ...changes.scamShield_settings.newValue };
        console.log('Settings updated:', extensionState.settings);
      }
      
      // Handle enabled state changes
      if (changes.scamShield_enabled) {
        extensionState.isEnabled = changes.scamShield_enabled.newValue;
        console.log('Extension enabled state:', extensionState.isEnabled);
      }
    }
  });
}

/**
 * Check if a URL can be scanned
 * @param {string} url - URL to check
 * @returns {boolean} True if URL can be scanned
 */
function isScannableUrl(url) {
  if (!url || typeof url !== 'string') return false;
  
  // Skip chrome://, chrome-extension://, and other restricted URLs
  const restrictedProtocols = ['chrome:', 'chrome-extension:', 'moz-extension:', 'edge:', 'opera:'];
  const protocol = new URL(url).protocol;
  
  if (restrictedProtocols.includes(protocol)) {
    return false;
  }
  
  // Skip file:// URLs for security
  if (protocol === 'file:') {
    return false;
  }
  
  // Skip local addresses
  if (url.includes('localhost') || url.includes('127.0.0.1')) {
    return false;
  }
  
  return true;
}

/**
 * Trigger a page scan
 * @param {number} tabId - Tab ID
 * @param {string} url - Page URL
 */
async function triggerPageScan(tabId, url) {
  if (!extensionState.isEnabled || !extensionState.settings.autoScan) {
    return;
  }
  
  try {
    // Send scan command to content script
    const response = await chrome.tabs.sendMessage(tabId, { action: 'scanPage' });
    
    if (response && response.issues) {
      console.log('Scan completed for:', url);
      
      // Update scan history
      updateScanHistory(url, response);
      
      // Show notification if enabled and high risk
      if (extensionState.settings.notifications && 
          response.scoreData && 
          response.scoreData.riskLevel === 'High') {
        showHighRiskNotification(url, response);
      }
    }
  } catch (error) {
    console.warn('Failed to trigger scan for tab:', tabId, error);
    
    // Content script might not be ready, try to inject it
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tabId },
        files: ['content.js']
      });
      
      // Retry scan after injection
      setTimeout(() => {
        triggerPageScan(tabId, url);
      }, 1000);
    } catch (injectError) {
      console.warn('Failed to inject content script:', injectError);
    }
  }
}

/**
 * Handle manual scan requests
 * @param {number} tabId - Tab ID
 * @param {string} url - Page URL
 * @param {function} sendResponse - Response callback
 */
async function handleScanRequest(tabId, url, sendResponse) {
  if (!extensionState.isEnabled) {
    sendResponse({ error: 'Extension is disabled' });
    return;
  }
  
  try {
    const response = await chrome.tabs.sendMessage(tabId, { action: 'scanPage' });
    
    if (response) {
      updateScanHistory(url, response);
      sendResponse(response);
    } else {
      sendResponse({ error: 'No response from content script' });
    }
  } catch (error) {
    console.error('Manual scan failed:', error);
    sendResponse({ error: 'Scan failed: ' + error.message });
  }
}

/**
 * Check if we have recent scan data for a tab
 * @param {number} tabId - Tab ID
 * @param {string} url - Page URL
 */
async function checkScanData(tabId, url) {
  try {
    const response = await chrome.tabs.sendMessage(tabId, { action: 'getScanData' });
    
    if (response && response.lastScanTime) {
      const scanAge = Date.now() - new Date(response.lastScanTime).getTime();
      const maxAge = 5 * 60 * 1000; // 5 minutes
      
      if (scanAge > maxAge) {
        // Scan data is stale, trigger new scan
        console.log('Scan data is stale, triggering new scan');
        triggerPageScan(tabId, url);
      }
    } else {
      // No scan data, trigger new scan
      triggerPageScan(tabId, url);
    }
  } catch (error) {
    console.warn('Failed to check scan data:', error);
  }
}

/**
 * Update scan history
 * @param {string} url - Page URL
 * @param {Object} scanData - Scan results
 */
function updateScanHistory(url, scanData) {
  const historyEntry = {
    url: url,
    title: scanData.title || 'Unknown Page',
    timestamp: new Date().toISOString(),
    score: scanData.scoreData?.score || 0,
    riskLevel: scanData.scoreData?.riskLevel || 'Unknown',
    issuesCount: scanData.issues?.length || 0
  };
  
  // Add to history
  extensionState.scanHistory.unshift(historyEntry);
  
  // Limit history size
  if (extensionState.scanHistory.length > 100) {
    extensionState.scanHistory = extensionState.scanHistory.slice(0, 100);
  }
  
  // Save to storage
  chrome.storage.local.set({ 
    'scamShield_scanHistory': extensionState.scanHistory 
  });
  
  extensionState.lastScanTime = new Date().toISOString();
}

/**
 * Show notification for high-risk pages
 * @param {string} url - Page URL
 * @param {Object} scanData - Scan results
 */
function showHighRiskNotification(url, scanData) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icon48.png',
    title: 'ScamShield Alert',
    message: `High-risk content detected on ${new URL(url).hostname}`,
    contextMessage: `Trust Score: ${scanData.scoreData.score}/100 - ${scanData.issues.length} issues found`
  });
}

/**
 * Update extension settings
 * @param {Object} newSettings - New settings object
 */
function updateExtensionSettings(newSettings) {
  extensionState.settings = { ...extensionState.settings, ...newSettings };
  
  chrome.storage.local.set({ 
    'scamShield_settings': extensionState.settings 
  });
  
  console.log('Extension settings updated:', extensionState.settings);
}

/**
 * Toggle extension enabled state
 * @param {boolean} enabled - New enabled state
 */
function toggleExtension(enabled) {
  extensionState.isEnabled = enabled;
  
  chrome.storage.local.set({ 
    'scamShield_enabled': enabled 
  });
  
  // Update badge
  updateBadge(enabled);
  
  console.log('Extension toggled:', enabled ? 'enabled' : 'disabled');
}

/**
 * Update extension badge
 * @param {boolean} enabled - Extension enabled state
 */
function updateBadge(enabled) {
  if (enabled) {
    chrome.action.setBadgeText({ text: 'ON' });
    chrome.action.setBadgeBackgroundColor({ color: '#28a745' });
  } else {
    chrome.action.setBadgeText({ text: 'OFF' });
    chrome.action.setBadgeBackgroundColor({ color: '#dc3545' });
  }
}

/**
 * Clear scan history
 */
function clearScanHistory() {
  extensionState.scanHistory = [];
  chrome.storage.local.remove(['scamShield_scanHistory']);
  console.log('Scan history cleared');
}

// Initialize badge on startup
updateBadge(extensionState.isEnabled);
