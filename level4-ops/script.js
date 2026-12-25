// Level 4 Ops — Interactive Savings Calculator, Health Check & Theme Toggle
(function () {
  "use strict";

  const RECLAIM_RATIO = 0.6; // Conservative 60% of repetitive manual hours saved
  const PILOT_FEE = 1000;
  const CORE_BUILD_FEE = 3500;
  const WEEKS_PER_YEAR = 52;
  const WORKDAYS_PER_WEEK = 5;

  const teamInput = document.getElementById("team-size");
  const hoursInput = document.getElementById("manual-hours");
  const rateInput = document.getElementById("hourly-rate");

  const teamOut = document.getElementById("team-size-val");
  const hoursOut = document.getElementById("manual-hours-val");
  const rateOut = document.getElementById("hourly-rate-val");

  const weeklyHoursEl = document.getElementById("out-weekly-hours");
  const monthlyHoursEl = document.getElementById("out-monthly-hours");
  const annualDollarsEl = document.getElementById("out-annual-dollars");
  const weeklyDollarsEl = document.getElementById("out-weekly-dollars");
  const paybackDaysEl = document.getElementById("out-payback-days");
  const corePaybackEl = document.getElementById("out-core-payback");

  const currencyFmt = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });

  function formatPayback(days) {
    if (days <= 1) {
      return "1 business day";
    }
    return Math.ceil(days) + " business days";
  }

  function updateCalculator() {
    if (!teamInput || !hoursInput || !rateInput) {
      return;
    }

    const team = Number(teamInput.value);
    const manualHoursPerPerson = Number(hoursInput.value);
    const hourlyRate = Number(rateInput.value);

    teamOut.textContent = team + " people";
    hoursOut.textContent = manualHoursPerPerson.toFixed(1) + " hrs";
    rateOut.textContent = "$" + hourlyRate + " / hr";

    const weeklyReclaimedHours = team * manualHoursPerPerson * RECLAIM_RATIO;
    const monthlyReclaimedHours = Math.round((weeklyReclaimedHours * WEEKS_PER_YEAR) / 12);
    const weeklyDollars = weeklyReclaimedHours * hourlyRate;
    const annualDollars = weeklyDollars * WEEKS_PER_YEAR;
    const dailyDollars = weeklyDollars / WORKDAYS_PER_WEEK;

    const pilotPaybackDays = dailyDollars > 0 ? PILOT_FEE / dailyDollars : 0;
    const corePaybackDays = dailyDollars > 0 ? CORE_BUILD_FEE / dailyDollars : 0;

    weeklyHoursEl.textContent = weeklyReclaimedHours.toFixed(1) + " hrs/wk";
    monthlyHoursEl.textContent = monthlyReclaimedHours + " hrs/month returned to client work";
    annualDollarsEl.textContent = currencyFmt.format(annualDollars) + " / yr";
    weeklyDollarsEl.textContent = currencyFmt.format(weeklyDollars) + " / week in reclaimed team time";
    paybackDaysEl.textContent = formatPayback(pilotPaybackDays);
    corePaybackEl.textContent =
      "$3,500 Full Build pays back in ~" + formatPayback(corePaybackDays);
  }

  if (teamInput && hoursInput && rateInput) {
    teamInput.addEventListener("input", updateCalculator);
    hoursInput.addEventListener("input", updateCalculator);
    rateInput.addEventListener("input", updateCalculator);
    updateCalculator();
  }

  // Theme toggle (light default, persists in localStorage)
  const themeBtn = document.getElementById("theme-toggle");
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      if (themeBtn) themeBtn.querySelector(".theme-label").textContent = "Light";
    } else {
      root.removeAttribute("data-theme");
      if (themeBtn) themeBtn.querySelector(".theme-label").textContent = "Dark";
    }
  }

  let savedTheme = "light";
  try {
    savedTheme = window.localStorage.getItem("l4ops-theme") || "light";
  } catch (_) {
    savedTheme = "light";
  }
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        window.localStorage.setItem("l4ops-theme", next);
      } catch (_) {
        // ignore storage restrictions
      }
    });
  }

  // Workflow Health Check + Client-Side 1-Page Summary (.md) Download
  const assessInputs = [
    { id: "assess-ops", out: "assess-ops-val", label: "Copy-Pasting Between Spreadsheets & CRM" },
    { id: "assess-handoffs", out: "assess-handoffs-val", label: "Chasing Leads, Candidates & Clients for Info" },
    { id: "assess-reporting", out: "assess-reporting-val", label: "Weekly & Bi-Weekly Client Reports" },
    { id: "assess-qa", out: "assess-qa-val", label: "Catching Mistakes Before Clients Do" },
    { id: "assess-async", out: "assess-async-val", label: "Reliability & Ownership of Automations" },
  ];

  const levelBadgeEl = document.getElementById("assess-level-badge");
  const meterFillEl = document.getElementById("assess-meter-fill");
  const summaryEl = document.getElementById("assess-summary");
  const scoreEl = document.getElementById("assess-score");
  const leakedHoursEl = document.getElementById("assess-leaked-hours");
  const leakedCostEl = document.getElementById("assess-leaked-cost");
  const packageEl = document.getElementById("assess-package");
  const packageWhyEl = document.getElementById("assess-package-why");
  const downloadBtn = document.getElementById("download-audit-brief");
  const downloadStatusEl = document.getElementById("assess-download-status");

  const LEVELS = [
    {
      level: 1,
      name: "All Manual",
      summary: "Almost everything is still done by hand—copy-pasting, forwarding emails, and pulling reports manually. Automating just one chore will pay off fast.",
      pkg: "$1,000 5-Day Pilot",
      why: "Start with 1 painful weekly chore in 5 days so you see real hours saved before committing to more.",
    },
    {
      level: 2,
      name: "One-Off AI Help",
      summary: "Your team uses AI here and there, but your best people still spend hours every week moving data between inboxes, spreadsheets, and client updates.",
      pkg: "$1,000 5-Day Pilot",
      why: "Automate 1 core workflow in 5 days, then roll into the $3,500 Full Build once your team sees it working.",
    },
    {
      level: 3,
      name: "Babysitting Tools",
      summary: "You have a few templates or basic Zaps, but they break quietly and someone still has to babysit them every week.",
      pkg: "$3,500 Full Build (3 Workflows)",
      why: "Replace fragile workarounds with 3 reliable, monitored workflows you own outright—with zero monthly software fees.",
    },
    {
      level: 4,
      name: "Hands-Free Ops",
      summary: "Your main workflows already run reliably in the background. The next win is connecting departments and adding instant safety alerts.",
      pkg: "$3,500 Full Build + $1,250/mo Support",
      why: "Connect intake, reporting, and onboarding end-to-end with ongoing care and new workflows every month.",
    },
    {
      level: 5,
      name: "Connected Autopilot",
      summary: "Your agency already runs smoothly with reliable, owned automations. Keep your edge by maintaining connections as you add clients.",
      pkg: "$1,250/mo Optional Support",
      why: "Keep your connected apps, summaries, and alert checks running smoothly as your agency grows.",
    },
  ];

  let latestAssessment = null;

  function updateAssessment() {
    if (!levelBadgeEl) return;
    const ratings = assessInputs.map((item) => {
      const el = document.getElementById(item.id);
      const out = document.getElementById(item.out);
      const val = el ? Number(el.value) : 2;
      if (out) out.textContent = val + " / 5";
      return { ...item, value: val };
    });

    const sum = ratings.reduce((acc, r) => acc + r.value, 0); // 5..25
    const score = Math.round(((sum - 5) / 20) * 100); // 0..100
    const avg = sum / ratings.length; // 1..5
    const levelIdx = Math.min(4, Math.max(0, Math.round(avg) - 1));
    const meta = LEVELS[levelIdx];

    const team = teamInput ? Number(teamInput.value) : 12;
    const hourlyRate = rateInput ? Number(rateInput.value) : 85;
    const gapFactor = Math.max(0.4, (5.2 - avg) * 0.95);
    const leakedHours = Math.round(team * gapFactor);
    const leakedWeeklyCost = leakedHours * hourlyRate;

    levelBadgeEl.textContent = "Level " + meta.level + " — " + meta.name;
    if (meterFillEl) meterFillEl.style.width = Math.max(8, score) + "%";
    if (summaryEl) summaryEl.textContent = meta.summary;
    if (scoreEl) scoreEl.textContent = score + " / 100";
    if (leakedHoursEl) leakedHoursEl.textContent = leakedHours + " hrs/wk";
    if (leakedCostEl) leakedCostEl.textContent = "~" + currencyFmt.format(leakedWeeklyCost) + "/wk spent on busywork";
    if (packageEl) packageEl.textContent = meta.pkg;
    if (packageWhyEl) packageWhyEl.textContent = meta.why;

    latestAssessment = {
      ratings,
      score,
      level: meta.level,
      levelName: meta.name,
      summary: meta.summary,
      leakedHours,
      leakedWeeklyCost,
      team,
      hourlyRate,
      recommendedPackage: meta.pkg,
      recommendedWhy: meta.why,
    };
  }

  assessInputs.forEach((item) => {
    const el = document.getElementById(item.id);
    if (el) el.addEventListener("input", updateAssessment);
  });
  if (teamInput) teamInput.addEventListener("input", updateAssessment);
  if (rateInput) rateInput.addEventListener("input", updateAssessment);
  updateAssessment();

  if (downloadBtn) {
    downloadBtn.addEventListener("click", function () {
      if (!latestAssessment) updateAssessment();
      const a = latestAssessment;
      const today = new Date().toISOString().slice(0, 10);
      const lines = [
        "# Level 4 Ops — Agency Workflow Health Check",
        "",
        "- **Date:** " + today,
        "- **Where You Stand:** Level " + a.level + " — " + a.levelName + " (" + a.score + "/100)",
        "- **Team Snapshot:** " + a.team + " people @ $" + a.hourlyRate + "/hr average cost",
        "- **Estimated Weekly Time Lost:** " + a.leakedHours + " hrs/wk (~" + currencyFmt.format(a.leakedWeeklyCost) + "/wk)",
        "- **Recommended Next Step:** " + a.recommendedPackage,
        "",
        "## Breakdown (1 = All Manual, 5 = Runs Automatically)",
        ...a.ratings.map((r) => "- **" + r.label + ":** " + r.value + "/5"),
        "",
        "## Summary & Recommended Next Step",
        a.summary,
        "",
        "**Why this option:** " + a.recommendedWhy,
        "",
        "---",
        "*Generated right in your browser by Level 4 Ops (no tracking, no monthly software fees).*",
        "",
      ];
      const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "level4-ops-audit-brief-" + today + ".txt";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (downloadStatusEl) {
        downloadStatusEl.textContent = "Downloaded level4-ops-audit-brief-" + today + ".txt";
      }
    });
  }

})();
