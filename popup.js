/**
 * Simple Popup script for ScamShield Chrome Extension
 */

document.addEventListener("DOMContentLoaded", () => {
  chrome.storage.local.get(["score", "riskLevel", "issues"], (data) => {

    console.log("Popup data:", data);

    if (!data || data.score === undefined) {
      document.getElementById("score").innerText = "Scan a page first";
      document.getElementById("risk").innerText = "";
      return;
    }

    document.getElementById("score").innerText = data.score;
    const riskEl = document.getElementById("risk");
    riskEl.innerText = data.riskLevel;
    riskEl.className = data.riskLevel.toLowerCase();
  });
});
