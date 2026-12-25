/**
 * RFPForge Ops — Website Interactivity
 * - Bid-Time & Win-Rate ROI Calculator
 * - Live Sample Compliance Matrix Filter
 */
(function () {
  "use strict";

  // 1. Sample Compliance Matrix Data (from RFP #CR-2026-IT-044)
  const SAMPLE_CLAUSES = [
    {
      clause: "2.1.1",
      category: "Technical",
      status: "COVERED",
      keyword: "SHALL",
      text: "Design, furnish, install, and test a 144-strand single-mode optical fiber ring connecting 14 municipal facilities with full OTDR certification reports.",
      action: "Covered: 110+ miles of similar city fiber work, with test reports."
    },
    {
      clause: "2.2.2",
      category: "Technical",
      status: "COVERED",
      keyword: "MUST",
      text: "Managed core infrastructure MUST maintain a minimum 99.95% monthly uptime SLA, backed by financial service credits.",
      action: "Covered: 99.98% uptime over 3 years, with service credits."
    },
    {
      clause: "3.1.1",
      category: "Security",
      status: "COVERED",
      keyword: "MUST",
      text: "Prime Contractor MUST hold an active SOC 2 Type II attestation covering Security and Availability audited within 12 months.",
      action: "Covered: current SOC 2 Type II report on file."
    },
    {
      clause: "3.1.3",
      category: "Security",
      status: "PARTIAL",
      keyword: "MUST",
      text: "Cloud-hosted management consoles MUST be authorized at FedRAMP High impact level for emergency-services telemetry.",
      action: "Partly: approved at the Moderate level only. Ask about High during Q&A."
    },
    {
      clause: "3.1.4",
      category: "Security",
      status: "GAP",
      keyword: "SHALL",
      text: "Contractor SHALL maintain an active CMMC Level 2 third-party certification (C3PAO assessed) prior to contract award.",
      action: "POSSIBLE DEAL-BREAKER: no certificate yet. Ask a question or team up with a certified partner."
    },
    {
      clause: "4.1.3",
      category: "Legal/Insurance",
      status: "PARTIAL",
      keyword: "MUST",
      text: "Excess/Umbrella Liability coverage MUST be maintained at a minimum limit of $10,000,000 per occurrence.",
      action: "Partly: current policy is $5M. Add the cost of $5M more cover to your price."
    },
    {
      clause: "4.2.1",
      category: "Legal/Insurance",
      status: "COVERED",
      keyword: "REQUIRED",
      text: "Bid Bond equal to 5% of total proposed price is REQUIRED with submission; 100% Performance & Payment Bonds from A-rated surety.",
      action: "Covered: bonding line of $8M per job, $20M total."
    },
    {
      clause: "4.2.3",
      category: "Legal/Insurance",
      status: "GAP",
      keyword: "SHALL",
      text: "Contractor SHALL provide 24/7 armed on-site physical security guards at the secondary substation during 90-day cutover.",
      action: "GAP: get a quote from a licensed security company before you fix the price."
    },
    {
      clause: "5.1.1",
      category: "Pricing/Timeline",
      status: "COVERED",
      keyword: "SHALL",
      text: "Substantial completion of the 18-mile fiber ring and Operations Center cutover SHALL be achieved within 180 calendar days of NTP.",
      action: "Covered: standard project schedule and training plan."
    },
    {
      clause: "5.2.1",
      category: "Pricing/Timeline",
      status: "COVERED",
      keyword: "MUST",
      text: "Pricing MUST be submitted as a Firm-Fixed-Price (FFP) schedule valid for 120 calendar days on Net 30 milestone billing.",
      action: "Covered: supplier prices held for 120 days."
    }
  ];

  const matrixBody = document.getElementById("sampleMatrixBody");
  const statusGroup = document.getElementById("sampleStatusFilters");
  const catSelect = document.getElementById("sampleCatSelect");
  let activeStatus = "ALL";
  let activeCat = "ALL";

  function pillClass(status) {
    if (status === "COVERED") return "pill-cov";
    if (status === "PARTIAL") return "pill-par";
    return "pill-gap";
  }

  function renderMatrix() {
    if (!matrixBody) return;
    const filtered = SAMPLE_CLAUSES.filter((row) => {
      const stOk = activeStatus === "ALL" || row.status === activeStatus;
      const catOk = activeCat === "ALL" || row.category === activeCat;
      return stOk && catOk;
    });

    matrixBody.innerHTML = "";
    if (filtered.length === 0) {
      const tr = document.createElement("tr");
      const td = document.createElement("td");
      td.colSpan = 5;
      td.style.color = "#64748b";
      td.textContent = "No sample clauses match the current filter combination.";
      tr.appendChild(td);
      matrixBody.appendChild(tr);
      return;
    }

    for (const row of filtered) {
      const tr = document.createElement("tr");
      tr.innerHTML =
        '<td class="mono"><strong>' + row.clause + "</strong></td>" +
        '<td><span class="pill pill-cat">' + row.category + "</span></td>" +
        '<td><span class="pill ' + pillClass(row.status) + '">' + row.status + "</span></td>" +
        "<td><strong>[" + row.keyword + "]</strong> " + row.text + "</td>" +
        '<td style="color:#475569">' + row.action + "</td>";
      matrixBody.appendChild(tr);
    }
  }

  if (statusGroup) {
    statusGroup.addEventListener("click", (e) => {
      const btn = e.target.closest("button[data-status]");
      if (!btn) return;
      activeStatus = btn.dataset.status;
      statusGroup.querySelectorAll(".fbtn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderMatrix();
    });
  }

  if (catSelect) {
    catSelect.addEventListener("change", () => {
      activeCat = catSelect.value;
      renderMatrix();
    });
  }

  renderMatrix();

  // 2. Interactive Bid-Time & Win-Rate ROI Calculator
  const rfpsSlider = document.getElementById("rfpsPerMonth");
  const hoursSlider = document.getElementById("hoursPerRfp");
  const costSlider = document.getElementById("hourlyCost");

  const rfpsVal = document.getElementById("rfpsPerMonthVal");
  const hoursVal = document.getElementById("hoursPerRfpVal");
  const costVal = document.getElementById("hourlyCostVal");

  const annualSavingsEl = document.getElementById("annualSavings");
  const paybackLineEl = document.getElementById("paybackLine");
  const hoursReclaimedEl = document.getElementById("hoursReclaimed");
  const extraBidsEl = document.getElementById("extraBids");
  const saasSavingsEl = document.getElementById("saasSavings");
  const annualRfpsEl = document.getElementById("annualRfps");

  const SETUP_FEE = 4000;
  const REDUCTION_RATE = 0.7; // 70% shredding & boilerplate labor reclaimed
  const ENTERPRISE_SAAS_ANNUAL = 24000;

  function formatCurrency(num) {
    return "$" + Math.round(num).toLocaleString("en-US");
  }

  function updateCalculator() {
    if (!rfpsSlider || !hoursSlider || !costSlider) return;

    const rfpsPerMonth = Number(rfpsSlider.value);
    const hoursPerRfp = Number(hoursSlider.value);
    const hourlyCost = Number(costSlider.value);

    const annualRfps = rfpsPerMonth * 12;
    const totalCurrentHours = annualRfps * hoursPerRfp;
    const hoursReclaimed = Math.round(totalCurrentHours * REDUCTION_RATE);
    const annualSavings = hoursReclaimed * hourlyCost;

    const postEngineHoursPerBid = Math.max(4, hoursPerRfp * (1 - REDUCTION_RATE));
    const extraBids = Math.floor(hoursReclaimed / postEngineHoursPerBid);

    const weeklySavings = annualSavings / 52;
    const paybackWeeks = weeklySavings > 0 ? Math.max(0.2, SETUP_FEE / weeklySavings) : 0;
    const threeYearSaasSavings = ENTERPRISE_SAAS_ANNUAL * 3 - SETUP_FEE;

    rfpsVal.textContent = rfpsPerMonth + (rfpsPerMonth === 1 ? " RFP/mo" : " RFPs/mo");
    hoursVal.textContent = hoursPerRfp + " hrs";
    costVal.textContent = "$" + hourlyCost + " / hr";

    annualSavingsEl.textContent = formatCurrency(annualSavings);
    paybackLineEl.textContent =
      "Pays back the $4,000 setup fee in " +
      (paybackWeeks < 1 ? "less than 1 week" : paybackWeeks.toFixed(1) + " weeks");
    hoursReclaimedEl.textContent = hoursReclaimed.toLocaleString("en-US") + " hrs";
    extraBidsEl.textContent = "+" + extraBids + " bids";
    saasSavingsEl.textContent = formatCurrency(threeYearSaasSavings);
    annualRfpsEl.textContent = annualRfps + " RFPs";
  }

  [rfpsSlider, hoursSlider, costSlider].forEach((el) => {
    if (el) el.addEventListener("input", updateCalculator);
  });

  updateCalculator();
})();
