// ScamShield - Intelligent Detection Scan
console.log("🛡️ ScamShield Intelligence Active");

// 1. ADVANCED DETECTION ENGINE - Categorized Patterns
const SCAM_PATTERNS = {
  HIGH_RISK: [
    { text: "earn money fast", pattern: /earn money fast/gi },
    { text: "guaranteed income", pattern: /guaranteed income/gi },
    { text: "pay registration fee", pattern: /pay registration fee/gi },
    { text: "limited time offer", pattern: /limited time offer/gi }
  ],
  MEDIUM_RISK: [
    { text: "no experience required", pattern: /no experience required/gi },
    { text: "work from home", pattern: /work from home/gi },
    { text: "urgent hiring", pattern: /urgent hiring/gi }
  ],
  CONTEXT_SIGNALS: [
    { text: "currency symbols", pattern: /[$₹]/g },
    { text: "large earnings claims", pattern: /(?:[$₹]\s?)(\d{4,})/g }, // Matches 4+ digits
    { text: "excessive exclamation marks", pattern: /!{3,}/g }
  ]
};

// 2. IMPLEMENT SCORING FUNCTION
function calculateScore(issues) {
  let score = 100;

  // Deductions: -25 each (High), -15 each (Medium), -10 each (Context)
  score -= (issues.high.length * 25);
  score -= (issues.medium.length * 15);
  score -= (issues.context.length * 10);

  // Extra penalties
  if (issues.high.length >= 3) {
    score -= 20;
  }

  const allDetected = [...issues.high, ...issues.medium];
  const hasPay = allDetected.some(m => m.toLowerCase().includes("pay"));
  const hasJob = allDetected.some(m => /hiring|job|work/.test(m.toLowerCase()));
  if (hasPay && hasJob) {
    score -= 15;
  }

  // Clamp score
  score = Math.max(0, score);

  // Risk levels: 70+ Low, 40-69 Medium, <40 High
  let riskLevel = "Low";
  if (score < 40) riskLevel = "High";
  else if (score < 70) riskLevel = "Medium";

  return {
    score,
    riskLevel
  };
}

// 4. DETECTION LOGIC
function detectScamPatterns() {
  console.log("Running scan...");
  
  let detectedIssues = {
    high: [],
    medium: [],
    context: []
  };
  
  const text = document.body.innerText;

  // Check High Risk
  SCAM_PATTERNS.HIGH_RISK.forEach(item => {
    if (item.pattern.test(text)) {
      if (!detectedIssues.high.includes(item.text)) {
        detectedIssues.high.push(item.text);
      }
    }
  });

  // Check Medium Risk
  SCAM_PATTERNS.MEDIUM_RISK.forEach(item => {
    if (item.pattern.test(text)) {
      if (!detectedIssues.medium.includes(item.text)) {
        detectedIssues.medium.push(item.text);
      }
    }
  });

  // Check Context Signals
  SCAM_PATTERNS.CONTEXT_SIGNALS.forEach(item => {
    const matches = text.match(item.pattern);
    if (matches) {
      if (!detectedIssues.context.includes(item.text)) {
        detectedIssues.context.push(item.text);
      }
    }
  });

  console.log("Detected:", detectedIssues);
  return detectedIssues;
}

// 5. RUN SCAN FUNCTION
function runScan() {
  const detectedIssues = detectScamPatterns();

  const result = calculateScore(detectedIssues);

  // Clear old data before setting new data
  chrome.storage.local.clear(() => {
    chrome.storage.local.set({
      score: result.score,
      riskLevel: result.riskLevel,
      issues: detectedIssues
    });

    console.log("Updated score:", result);
  });

  // 4. DEBUG OUTPUT (MANDATORY)
  console.log("Final Score:", result);

  // Visual Highlighting (Unchanged logic)
  highlightKeywords(document.body);
}

// Force fresh scan on page load
(function() {
  runScan();
})();

// --- Visual Highlighting & Tooltip System ---

// Create tooltip element
const tooltip = document.createElement("div");
tooltip.className = "scamshield-tooltip";
Object.assign(tooltip.style, {
  position: "fixed",
  background: "#1e293b",
  color: "white",
  padding: "8px 12px",
  borderRadius: "6px",
  fontSize: "12px",
  zIndex: "99999",
  display: "none",
  boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
  pointerEvents: "none",
  maxWidth: "200px",
  lineHeight: "1.4"
});
document.body.appendChild(tooltip);

function showTooltip(e, text) {
  tooltip.innerHTML = text;
  tooltip.style.display = "block";
  tooltip.style.left = (e.clientX + 15) + "px";
  tooltip.style.top = (e.clientY + 15) + "px";
}

function hideTooltip() {
  tooltip.style.display = "none";
}

function highlightKeywords(node) {
  if (["SCRIPT", "STYLE", "TEXTAREA", "INPUT"].includes(node.tagName)) return;

  if (node.nodeType === Node.TEXT_NODE) {
    let content = node.nodeValue;
    if (!content.trim()) return;

    let modified = false;
    const allItems = [
      ...SCAM_PATTERNS.HIGH_RISK.map(i => ({ ...i, severity: 'High', color: '#ff4444' })), // Professional Red
      ...SCAM_PATTERNS.MEDIUM_RISK.map(i => ({ ...i, severity: 'Medium', color: '#ffbb33' })), // Professional Orange/Amber
      ...SCAM_PATTERNS.CONTEXT_SIGNALS.map(i => ({ ...i, severity: 'Context', color: '#ffeb3b' })) // Yellow
    ];

    allItems.forEach(item => {
      // Create a global regex if not already
      const regex = new RegExp(`(${item.pattern.source})`, "gi");
      if (regex.test(content)) {
        modified = true;
        content = content.replace(regex, `<mark class="scamshield-mark" data-risk="${item.severity}" data-desc="${item.text}" style="background:${item.color};color:black;padding:0 2px;border-radius:2px;cursor:help;mix-blend-mode:multiply;">$1</mark>`);
      }
    });

    if (modified) {
      const span = document.createElement("span");
      span.innerHTML = content;
      node.replaceWith(span);

      // Attach tooltip events to marks
      span.querySelectorAll(".scamshield-mark").forEach(mark => {
        const risk = mark.getAttribute("data-risk");
        const desc = mark.getAttribute("data-desc");
        const tooltipHtml = `<b style="color:${risk === 'High' ? '#ff4444' : (risk === 'Medium' ? '#ffbb33' : '#777')}">${risk} Risk</b><br>${desc}`;
        
        mark.addEventListener("mouseenter", (e) => showTooltip(e, tooltipHtml));
        mark.addEventListener("mousemove", (e) => showTooltip(e, tooltipHtml));
        mark.addEventListener("mouseleave", hideTooltip);
      });
    }
  } else {
    Array.from(node.childNodes).forEach(highlightKeywords);
  }
}

// Message Listener for manual rescans
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "scanPage") {
    runScan();
    sendResponse({ status: "Scan completed" });
  }
});