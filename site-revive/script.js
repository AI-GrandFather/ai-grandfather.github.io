/**
 * SiteRevive Studio — Interactive Before/After Slider & Website Revenue Leak Calculator
 * Pure vanilla JS, zero external dependencies.
 */

(function () {
  "use strict";

  // 1. Before / After Conversion Slider
  const baRange = document.getElementById("baRange");
  const baBeforeLayer = document.getElementById("baBeforeLayer");
  const baDivider = document.getElementById("baDivider");
  const presetButtons = document.querySelectorAll("[data-ba-preset]");

  function setSplit(pct) {
    const clamped = Math.max(5, Math.min(95, Number(pct)));
    if (baRange) baRange.value = String(clamped);
    if (baBeforeLayer) {
      baBeforeLayer.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    }
    if (baDivider) {
      baDivider.style.left = `${clamped}%`;
    }
    presetButtons.forEach((btn) => {
      const target = Number(btn.getAttribute("data-ba-preset"));
      btn.classList.toggle("is-active", Math.abs(target - clamped) <= 4);
    });
  }

  if (baRange) {
    baRange.addEventListener("input", (e) => setSplit(e.target.value));
    presetButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        setSplit(btn.getAttribute("data-ba-preset"));
      });
    });
    setSplit(50);
  }

  // 2. Website Revenue Leak Calculator (with Industry Presets + .md Export)
  const visitorsInput = document.getElementById("visitorsInput");
  const convInput = document.getElementById("convInput");
  const valueInput = document.getElementById("valueInput");

  const visitorsVal = document.getElementById("visitorsVal");
  const convVal = document.getElementById("convVal");
  const valueVal = document.getElementById("valueVal");

  const activeIndustryTag = document.getElementById("activeIndustryTag");
  const extraMonthlyRev = document.getElementById("extraMonthlyRev");
  const newConvRate = document.getElementById("newConvRate");
  const extraLeads = document.getElementById("extraLeads");
  const extraAnnualRev = document.getElementById("extraAnnualRev");
  const paybackTime = document.getElementById("paybackTime");
  const liftButtons = document.querySelectorAll(".lift-pills [data-lift]");
  const industryButtons = document.querySelectorAll("[data-industry]");
  const downloadBtn = document.getElementById("downloadAuditSummary");

  const REBUILD_FEE = 1800;
  const CLOSE_RATE = 0.35;
  let liftPct = 1.6;
  let activeIndustryLabel = "Med Spa";

  function formatCurrency(num) {
    return "$" + Math.round(num).toLocaleString("en-US");
  }

  function computeMetrics() {
    const visitors = Number(visitorsInput.value);
    const currentConv = Number(convInput.value);
    const avgValue = Number(valueInput.value);

    const projectedConv = currentConv + liftPct;
    const incrementalLeads = visitors * (liftPct / 100);
    const incrementalClients = incrementalLeads * CLOSE_RATE;
    const monthlyUpside = incrementalClients * avgValue;
    const annualUpside = monthlyUpside * 12;
    const paybackDays = monthlyUpside > 0 ? Math.max(1, Math.round((REBUILD_FEE / monthlyUpside) * 30)) : null;

    return {
      visitors,
      currentConv,
      avgValue,
      projectedConv,
      incrementalLeads,
      incrementalClients,
      monthlyUpside,
      annualUpside,
      paybackDays
    };
  }

  function updateRoi() {
    if (!visitorsInput || !convInput || !valueInput) return;

    const m = computeMetrics();

    if (visitorsVal) visitorsVal.textContent = m.visitors.toLocaleString("en-US");
    if (convVal) convVal.textContent = m.currentConv.toFixed(1) + "%";
    if (valueVal) valueVal.textContent = formatCurrency(m.avgValue);

    if (activeIndustryTag) {
      activeIndustryTag.textContent = `${activeIndustryLabel.toUpperCase()} · ESTIMATE`;
    }
    if (extraMonthlyRev) extraMonthlyRev.textContent = formatCurrency(m.monthlyUpside);
    if (newConvRate) newConvRate.textContent = m.projectedConv.toFixed(1) + "%";
    if (extraLeads) extraLeads.textContent = "+" + Math.round(m.incrementalLeads) + " leads";
    if (extraAnnualRev) extraAnnualRev.textContent = formatCurrency(m.annualUpside);

    if (paybackTime) {
      if (!m.paybackDays) {
        paybackTime.textContent = "—";
      } else {
        paybackTime.textContent =
          m.paybackDays <= 45
            ? `${m.paybackDays} day${m.paybackDays === 1 ? "" : "s"}`
            : `${(m.paybackDays / 30).toFixed(1)} mos`;
      }
    }
  }

  function buildAuditSummaryMarkdown() {
    const m = computeMetrics();
    const today = new Date().toISOString().slice(0, 10);
    const paybackLabel = !m.paybackDays
      ? "N/A"
      : m.paybackDays <= 45
      ? `${m.paybackDays} day${m.paybackDays === 1 ? "" : "s"}`
      : `${(m.paybackDays / 30).toFixed(1)} months`;

    return [
      "# SiteRevive Studio — Website Revenue Leak Summary",
      "",
      `- **Date:** ${today}`,
      `- **Industry Profile:** ${activeIndustryLabel}`,
      `- **Monthly Website Visitors:** ${m.visitors.toLocaleString("en-US")}`,
      `- **Contact Rate Today:** ${m.currentConv.toFixed(1)}%`,
      `- **Contact Rate After the Rebuild:** ${m.projectedConv.toFixed(1)}% (+${liftPct.toFixed(1)}% lift)`,
      `- **Average Job / Client Value:** ${formatCurrency(m.avgValue)}`,
      "- **Enquiries That Become Customers (assumed):** 35%",
      "",
      "## Estimated Revenue Leak",
      "",
      `- **Missed Leads / Month:** +${Math.round(m.incrementalLeads)} leads`,
      `- **Lost Monthly Revenue:** ${formatCurrency(m.monthlyUpside)}`,
      `- **Lost Annual Revenue:** ${formatCurrency(m.annualUpside)}`,
      `- **$1,800 Flat Rebuild Payback Time:** ${paybackLabel}`,
      "",
      "## 48-Hour Website Rebuild ($1,800 Flat)",
      "",
      "1. 5 pages, designed for phones first and built to load in about a second.",
      "2. One-tap call button and simple booking, always in view.",
      "3. Set up for local Google searches, with fast images.",
      "4. Free hosting, and you own everything.",
      "",
      "---",
      "Estimate only. Made in your browser; nothing was sent to us."
    ].join("\n") + "\n";
  }

  if (visitorsInput && convInput && valueInput) {
    [visitorsInput, convInput, valueInput].forEach((el) => {
      el.addEventListener("input", () => {
        activeIndustryLabel = "Custom";
        industryButtons.forEach((b) => b.classList.remove("is-active"));
        updateRoi();
      });
    });

    liftButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        liftPct = Number(btn.getAttribute("data-lift")) || 1.5;
        liftButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        updateRoi();
      });
    });

    industryButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const visitors = btn.getAttribute("data-visitors");
        const conv = btn.getAttribute("data-conv");
        const value = btn.getAttribute("data-value");
        const lift = Number(btn.getAttribute("data-lift")) || 1.5;

        if (visitors) visitorsInput.value = visitors;
        if (conv) convInput.value = conv;
        if (value) valueInput.value = value;
        liftPct = lift;
        activeIndustryLabel = btn.textContent.trim();

        industryButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        liftButtons.forEach((b) => {
          const bLift = Number(b.getAttribute("data-lift"));
          b.classList.toggle("is-active", Math.abs(bLift - liftPct) < 0.05);
        });
        updateRoi();
      });
    });

    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        const md = buildAuditSummaryMarkdown();
        const slug = activeIndustryLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-");
        const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `siterevive-leak-summary-${slug}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }

    updateRoi();
  }
})();
