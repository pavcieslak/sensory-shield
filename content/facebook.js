/**
 * SensoryShield - Facebook Content Script
 * Copyright (c) 2026. MIT License (AS IS disclaimer applies).
 * Zero remote analytics, strictly client-side DOM processing.
 */

(function () {
  "use strict";

  const SPONSORED_RE = /\b(sponsored|sponsorowane|paid partnership|płatna współpraca|platna wspolpraca)\b/i;
  const SUGGESTED_RE = /\b(suggested for you|proponowane dla ciebie|recommended for you|rekomendowane dla ciebie|posts you might like|posty, które mogą ci się spodobać)\b/i;
  const GOSSIP_CLICKBAIT_RE = /\b(celebryt\w*|pudelek|plotek|kozaczek|pomponik|plejada|jastrz[aą]b\s*post|show[\s-]?biznes|nie uwierzysz|szokuj[aą]c\w*|drama w sieci|skandal|tajemnica gwiazd|gor[aą]ce plotki|kardashian|influencer\w*\s+drama|gossip|tabloid|you won't believe|shocking photos)\b/i;

  const FacebookHandler = {
    selectors: [
      "div[data-pagelet^='FeedUnit']",
      "div[role='feed'] > div",
      "div[role='article']",
      "div.x1yztbdb"
    ],

    init() {
      const selectorString = this.selectors.join(", ");
      window.SensoryShield.createObserver("div[role='main'], body", selectorString, (element) => {
        this.processElement(element);
      });
    },

    processElement(element) {
      if (!element) return;
      if (
        element.classList.contains("sensory-shield-collapsed") ||
        element.classList.contains("sensory-shield-blurred") ||
        element.classList.contains("sensory-shield-mode-collapse") ||
        element.getAttribute("data-sensory-shield-dismissed") === "1"
      ) {
        return;
      }
      if (!window.SensoryShield.settings.enabled) return;

      const textCorpus = this.extractTextCorpus(element);
      const reason = this.getBlockReason(textCorpus);
      if (reason) {
        const author = this.extractAuthor(element);
        window.SensoryShield.collapseElement(element, reason, { author });
      }
    },

    extractAuthor(element) {
      const link = element.querySelector("h2 a, h3 a, h4 a, strong a, a[role='link'] strong");
      return (link && link.textContent ? link.textContent : "").trim().slice(0, 80);
    },

    getBlockReason(textCorpus) {
      if (!textCorpus) return null;
      const settings = window.SensoryShield.settings;

      if (settings.hideSponsored && SPONSORED_RE.test(textCorpus.slice(0, 420))) {
        return "Facebook sponsored";
      }

      if (settings.hideSuggested && SUGGESTED_RE.test(textCorpus.slice(0, 420))) {
        return "Facebook suggested";
      }

      if (settings.hideGossip && GOSSIP_CLICKBAIT_RE.test(textCorpus)) {
        return "Facebook gossip/clickbait";
      }

      if (window.SensoryShield.shouldBlock(textCorpus)) {
        return "Facebook keyword match";
      }

      return null;
    },

    extractTextCorpus(element) {
      const parts = [];

      const textNodes = element.querySelectorAll("div[dir='auto'], span[dir='auto'], strong, h2, h3, h4");
      textNodes.forEach((node) => {
        if (node && node.textContent) {
          parts.push(node.textContent);
        }
      });

      const images = element.querySelectorAll("img");
      images.forEach((img) => {
        const alt = img.getAttribute("alt");
        const ariaLabel = img.getAttribute("aria-label");
        if (alt) parts.push(alt);
        if (ariaLabel) parts.push(ariaLabel);
      });

      const links = element.querySelectorAll("a[aria-label], a span");
      links.forEach((link) => {
        const ariaLabel = link.getAttribute("aria-label");
        if (ariaLabel) parts.push(ariaLabel);
        if (link.textContent) parts.push(link.textContent);
      });

      return parts.join(" ").toLowerCase();
    },

    rescan() {
      const selectorString = this.selectors.join(", ");
      document.querySelectorAll(selectorString).forEach((element) => {
        if (!window.SensoryShield.settings.enabled) {
          element.classList.remove(
            "sensory-shield-collapsed",
            "sensory-shield-blurred",
            "sensory-shield-mode-collapse"
          );
          const ov = element.querySelector(".sensory-shield-overlay");
          if (ov) ov.remove();
          return;
        }
        const textCorpus = this.extractTextCorpus(element);
        const reason = this.getBlockReason(textCorpus);
        if (reason) {
          const author = this.extractAuthor(element);
          window.SensoryShield.collapseElement(element, reason, { author });
        }
      });
    }
  };

  window.SensoryShield.init(FacebookHandler);
})();
