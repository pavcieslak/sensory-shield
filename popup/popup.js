/**
 * SensoryShield - Popup Controller
 * Copyright (c) 2026. MIT License (AS IS disclaimer applies).
 * Strictly secure DOM construction: zero innerHTML, zero eval.
 */

document.addEventListener("DOMContentLoaded", async () => {
  // Status & Master
  const statusBadge = document.getElementById("status-badge");
  const toggleMaster = document.getElementById("toggle-master");

  // Tab Buttons & Panes
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTabId = btn.getAttribute("data-tab");
      
      tabBtns.forEach(b => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      tabPanes.forEach(p => p.classList.remove("active"));

      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      const targetPane = document.getElementById(targetTabId);
      if (targetPane) {
        targetPane.classList.add("active");
      }
    });
  });

  // Sensory Toggles
  const toggleShorts = document.getElementById("toggle-shorts");
  const toggleBadges = document.getElementById("toggle-badges");
  const toggleSidebar = document.getElementById("toggle-sidebar");
  const toggleHoverAutoplay = document.getElementById("toggle-hover-autoplay");
  const toggleCalmTitles = document.getElementById("toggle-calm-titles");
  const toggleDesaturate = document.getElementById("toggle-desaturate");
  const toggleComments = document.getElementById("toggle-comments");
  const toggleSponsored = document.getElementById("toggle-sponsored");
  const toggleSuggested = document.getElementById("toggle-suggested");
  const toggleGossip = document.getElementById("toggle-gossip");
  const toggleTimeAnchor = document.getElementById("toggle-time-anchor");

  // Keyword Elements
  const formAddKeyword = document.getElementById("form-add-keyword");
  const inputKeyword = document.getElementById("input-keyword");
  const keywordChipsContainer = document.getElementById("keyword-chips");
  const btnResetKeywords = document.getElementById("btn-reset-keywords");
  const btnExportKeywords = document.getElementById("btn-export-keywords");
  const btnImportKeywords = document.getElementById("btn-import-keywords");
  const inputImportFile = document.getElementById("input-import-file");
  const presetBtns = document.querySelectorAll("[data-preset]");
  const modeBtns = document.querySelectorAll("[data-mode]");
  const statCount = document.getElementById("stat-count");

  // Fetch initial settings from chrome.storage.local
  const data = await chrome.storage.local.get("sensoryShieldSettings");
  let settings = data.sensoryShieldSettings || {
    enabled: true,
    hideShorts: true,
    muteNotificationBadges: true,
    dimSidebar: false,
    blockAutoplayHover: true,
    normalizeTitles: true,
    desaturateThumbnails: false,
    hideComments: true,
    filterMode: "hide",
    hideSponsored: true,
    hideSuggested: true,
    hideGossip: true,
    timeAnchorEnabled: false,
    timeAnchorMinutes: 30,
    blockedKeywords: [],
    customKeywords: [],
    stats: { totalHidden: 0 }
  };

  function syncUI() {
    toggleMaster.checked = !!settings.enabled;
    toggleShorts.checked = !!settings.hideShorts;
    toggleBadges.checked = !!settings.muteNotificationBadges;
    toggleSidebar.checked = !!settings.dimSidebar;
    toggleHoverAutoplay.checked = !!settings.blockAutoplayHover;
    toggleCalmTitles.checked = !!settings.normalizeTitles;
    toggleDesaturate.checked = !!settings.desaturateThumbnails;
    toggleComments.checked = !!settings.hideComments;
    toggleSponsored.checked = settings.hideSponsored !== false;
    toggleSuggested.checked = settings.hideSuggested !== false;
    toggleGossip.checked = settings.hideGossip !== false;
    toggleTimeAnchor.checked = !!settings.timeAnchorEnabled;

    if (settings.enabled) {
      statusBadge.textContent = "Active";
      statusBadge.classList.remove("disabled");
    } else {
      statusBadge.textContent = "Paused";
      statusBadge.classList.add("disabled");
    }

    const currentMode = settings.filterMode || "hide";
    modeBtns.forEach((btn) => {
      const active = btn.getAttribute("data-mode") === currentMode;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    statCount.textContent = String((settings.stats && settings.stats.totalHidden) ? settings.stats.totalHidden : 0);
    renderChips();
  }

  async function saveSettings() {
    await chrome.storage.local.set({ sensoryShieldSettings: settings });
    syncUI();
  }

  // Pure, secure DOM creation with zero innerHTML
  function renderChips() {
    while (keywordChipsContainer.firstChild) {
      keywordChipsContainer.removeChild(keywordChipsContainer.firstChild);
    }

    const allKeywords = [
      ...(settings.blockedKeywords || []).map(k => ({ text: k, isCustom: false })),
      ...(settings.customKeywords || []).map(k => ({ text: k, isCustom: true }))
    ];

    allKeywords.forEach(({ text, isCustom }) => {
      const chip = document.createElement("div");
      chip.className = isCustom ? "chip custom" : "chip";

      const textSpan = document.createElement("span");
      textSpan.textContent = text;

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "chip-remove";
      removeBtn.setAttribute("title", "Remove keyword");
      removeBtn.setAttribute("aria-label", `Remove ${text}`);
      removeBtn.textContent = "×";

      removeBtn.addEventListener("click", () => {
        removeKeyword(text, isCustom);
      });

      chip.appendChild(textSpan);
      chip.appendChild(removeBtn);
      keywordChipsContainer.appendChild(chip);
    });
  }

  function removeKeyword(text, isCustom) {
    const textLower = text.toLowerCase().trim();
    if (isCustom) {
      settings.customKeywords = (settings.customKeywords || []).filter(k => k.toLowerCase().trim() !== textLower);
    } else {
      settings.blockedKeywords = (settings.blockedKeywords || []).filter(k => k.toLowerCase().trim() !== textLower);
    }
    saveSettings();
  }

  // Event Listeners for Toggles
  toggleMaster.addEventListener("change", (e) => {
    settings.enabled = e.target.checked;
    saveSettings();
  });

  toggleShorts.addEventListener("change", (e) => {
    settings.hideShorts = e.target.checked;
    saveSettings();
  });

  toggleBadges.addEventListener("change", (e) => {
    settings.muteNotificationBadges = e.target.checked;
    saveSettings();
  });

  toggleSidebar.addEventListener("change", (e) => {
    settings.dimSidebar = e.target.checked;
    saveSettings();
  });

  toggleHoverAutoplay.addEventListener("change", (e) => {
    settings.blockAutoplayHover = e.target.checked;
    saveSettings();
  });

  toggleCalmTitles.addEventListener("change", (e) => {
    settings.normalizeTitles = e.target.checked;
    saveSettings();
  });

  toggleDesaturate.addEventListener("change", (e) => {
    settings.desaturateThumbnails = e.target.checked;
    saveSettings();
  });

  toggleComments.addEventListener("change", (e) => {
    settings.hideComments = e.target.checked;
    saveSettings();
  });

  toggleSponsored.addEventListener("change", (e) => {
    settings.hideSponsored = e.target.checked;
    saveSettings();
  });

  toggleSuggested.addEventListener("change", (e) => {
    settings.hideSuggested = e.target.checked;
    saveSettings();
  });

  toggleGossip.addEventListener("change", (e) => {
    settings.hideGossip = e.target.checked;
    saveSettings();
  });

  toggleTimeAnchor.addEventListener("change", (e) => {
    settings.timeAnchorEnabled = e.target.checked;
    saveSettings();
  });

  // Form submit for adding custom keyword (case-insensitive deduplication)
  formAddKeyword.addEventListener("submit", (e) => {
    e.preventDefault();
    const val = inputKeyword.value.trim();
    if (!val) return;

    settings.customKeywords = settings.customKeywords || [];
    const valLower = val.toLowerCase();
    const exists = settings.customKeywords.some(k => k.toLowerCase().trim() === valLower) || 
                   (settings.blockedKeywords || []).some(k => k.toLowerCase().trim() === valLower);

    if (!exists) {
      settings.customKeywords.push(val.toLowerCase());
      inputKeyword.value = "";
      saveSettings();
    }
  });

  // Quick Presets (v1.2.0)
  const PRESETS = {
    light: {
      hideShorts: true,
      muteNotificationBadges: true,
      blockAutoplayHover: false,
      normalizeTitles: false,
      desaturateThumbnails: false,
      hideComments: false,
      dimSidebar: false,
      hideSponsored: true,
      hideSuggested: false,
      hideGossip: false,
      timeAnchorEnabled: false
    },
    balanced: {
      hideShorts: true,
      muteNotificationBadges: true,
      blockAutoplayHover: true,
      normalizeTitles: true,
      desaturateThumbnails: false,
      hideComments: false,
      dimSidebar: false,
      hideSponsored: true,
      hideSuggested: true,
      hideGossip: true,
      timeAnchorEnabled: false
    },
    calm: {
      hideShorts: true,
      muteNotificationBadges: true,
      blockAutoplayHover: true,
      normalizeTitles: true,
      desaturateThumbnails: true,
      hideComments: true,
      dimSidebar: true,
      hideSponsored: true,
      hideSuggested: true,
      hideGossip: true,
      timeAnchorEnabled: true
    }
  };

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-preset");
      if (PRESETS[key]) {
        settings = { ...settings, ...PRESETS[key] };
        presetBtns.forEach((b) => b.classList.toggle("active", b === btn));
        saveSettings();
      }
    });
  });

  // Display Mode buttons: hide | blur | collapse
  modeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.getAttribute("data-mode");
      if (mode === "hide" || mode === "blur" || mode === "collapse") {
        settings.filterMode = mode;
        saveSettings();
      }
    });
  });

  // Export keywords & settings as JSON
  if (btnExportKeywords) {
    btnExportKeywords.addEventListener("click", () => {
      const payload = {
        app: "SensoryShield",
        version: "1.2.0",
        exportedAt: new Date().toISOString(),
        filterMode: settings.filterMode || "hide",
        blockedKeywords: settings.blockedKeywords || [],
        customKeywords: settings.customKeywords || []
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "sensoryshield-keywords.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    });
  }

  // Import keywords & settings from JSON
  if (btnImportKeywords && inputImportFile) {
    btnImportKeywords.addEventListener("click", () => inputImportFile.click());
    inputImportFile.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed.blockedKeywords)) {
          settings.blockedKeywords = parsed.blockedKeywords.filter((k) => typeof k === "string" && k.trim());
        }
        if (Array.isArray(parsed.customKeywords)) {
          settings.customKeywords = parsed.customKeywords.filter((k) => typeof k === "string" && k.trim());
        }
        if (parsed.filterMode === "hide" || parsed.filterMode === "blur" || parsed.filterMode === "collapse") {
          settings.filterMode = parsed.filterMode;
        }
        saveSettings();
      } catch (err) {
        console.warn("SensoryShield import failed:", err);
      } finally {
        inputImportFile.value = "";
      }
    });
  }

  // Reset to default keyword list
  btnResetKeywords.addEventListener("click", () => {
    const DEFAULT_KEYWORDS = [
      "bikini", "lingerie", "haul", "try on", "thirst", "model", "onlyfans",
      "hot girl", "dating advice", "dating coach", "alpha female", "baddie",
      "cosplay babe", "egirl", "nsfw", "cleavage", "feet", "waifu", "kpop idol fancam",
      "sugar baby", "hypergamy", "asmr girlfriend", "pov girlfriend", "boudoir",
      "twerk", "glamour", "swimwear", "shein haul", "micro bikini",
      "strój kąpielowy", "stroj kapielowy", "bielizna", "półnaga", "gorące fotki",
      "sesja w bikini", "dekolt", "wyzywające zdjęcia", "nagie zdjęcia"
    ];
    settings.blockedKeywords = [...DEFAULT_KEYWORDS];
    settings.customKeywords = [];
    saveSettings();
  });

  syncUI();
});
