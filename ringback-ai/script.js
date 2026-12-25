(() => {
  "use strict";

  // 1. Missed-Call Revenue Leak Calculator
  const missedCallsEl = document.getElementById("missedCalls");
  const avgJobValueEl = document.getElementById("avgJobValue");
  const closeRateEl = document.getElementById("closeRate");

  const fmtUsd = (n) => "$" + Math.round(n).toLocaleString("en-US");

  function updateCalculator() {
    const callsPerWeek = Number(missedCallsEl.value);
    const avgJob = Number(avgJobValueEl.value);
    const closeRate = Number(closeRateEl.value) / 100;

    document.getElementById("missedCallsVal").textContent = callsPerWeek + " calls/wk";
    document.getElementById("avgJobValueVal").textContent = fmtUsd(avgJob);
    document.getElementById("closeRateVal").textContent = Math.round(closeRate * 100) + "%";

    const monthlyCalls = callsPerWeek * 4.33;
    const monthlyLeak = monthlyCalls * closeRate * avgJob;
    const annualLeak = monthlyLeak * 12;
    const monthlyRecovery = monthlyLeak * 0.65;
    const paybackDays = monthlyRecovery > 0 ? Math.max(1, Math.ceil((1500 / monthlyRecovery) * 30)) : 30;
    const paybackJobs = Math.max(1, Math.ceil(1500 / avgJob));

    document.getElementById("monthlyLeak").textContent = fmtUsd(monthlyLeak);
    document.getElementById("annualLeak").textContent = fmtUsd(annualLeak);
    document.getElementById("monthlyRecovery").textContent = fmtUsd(monthlyRecovery);
    document.getElementById("paybackDays").textContent = paybackDays + (paybackDays === 1 ? " day" : " days");
    document.getElementById("paybackJobs").textContent = "≈ " + paybackJobs + (paybackJobs === 1 ? " recovered job" : " recovered jobs");
  }

  [missedCallsEl, avgJobValueEl, closeRateEl].forEach((el) => {
    if (el) el.addEventListener("input", updateCalculator);
  });
  updateCalculator();

  // 2. Interactive Call & 15-Second SMS Simulator
  const SCENARIOS = {
    hvac: {
      business: "Summit Air & Heating — Dallas, TX",
      steps: [
        {
          type: "system",
          speaker: "Inbound Call · 9:04 PM",
          time: "00:00",
          text: "Missed call from +1 (214) 555-0142. Nobody picked up after 3 rings, so RingBack steps in.",
          state: { leadId: "lead_hvac_0142", vertical: "hvac", urgency: "pending", stage: "missed_call", zip: null, slot: null },
        },
        {
          type: "ai",
          speaker: "RingBack · text back",
          time: "00:14",
          text: "Hi, this is Summit Air & Heating—sorry we missed your call! We're helping a customer right now. Text back what's going on and your 5-digit zip code and we'll get you on the schedule fast.",
          state: { leadId: "lead_hvac_0142", vertical: "hvac", urgency: "pending", stage: "awaiting_issue", zip: null, slot: null },
        },
        {
          type: "caller",
          speaker: "Homeowner · text",
          time: "00:39",
          text: "Our AC died at 9pm and it's 88 inside, zip 75201",
          state: { leadId: "lead_hvac_0142", vertical: "hvac", urgency: "emergency", stage: "awaiting_window", issue: "AC died at 9pm, 88° inside", zip: "75201", estJobValue: "$1,450", slot: null },
        },
        {
          type: "ai",
          speaker: "RingBack · text",
          time: "00:44",
          text: "Priority emergency noted for 75201. Which slot works best? Reply 1 for 'Tonight — 90-Min Priority Emergency Dispatch' or 2 for 'Tomorrow 7:30 AM — First Truck Out'.",
          state: { leadId: "lead_hvac_0142", vertical: "hvac", urgency: "emergency", stage: "awaiting_window", issue: "AC died at 9pm, 88° inside", zip: "75201", estJobValue: "$1,450", slot: null },
        },
        {
          type: "caller",
          speaker: "Homeowner · text",
          time: "01:02",
          text: "1 - tonight please!",
          state: { leadId: "lead_hvac_0142", vertical: "hvac", urgency: "emergency", stage: "booked", issue: "AC died at 9pm, 88° inside", zip: "75201", estJobValue: "$1,450", bookingCode: "RB-9378", slot: "Tonight — 90-Min Priority Emergency Dispatch" },
          booked: {
            code: "RB-9378",
            slot: "Tonight — 90-Min Priority Emergency Dispatch (ZIP 75201)",
            ownerSms: "[RingBack BOOKED RB-9378] EMERGENCY HVAC | +12145550142 | ZIP 75201 | Slot: Tonight 90-Min Dispatch | Issue: AC died at 9pm, 88° inside | Est: $1,450",
          },
        },
      ],
    },
    plumbing: {
      business: "ClearFlow Plumbing Co. — Austin, TX",
      steps: [
        {
          type: "system",
          speaker: "Inbound Call · Saturday 11:18 AM",
          time: "00:00",
          text: "Missed call from +1 (512) 555-0188 while the dispatcher was on another line. RingBack texts back.",
          state: { leadId: "lead_plmb_0188", vertical: "plumbing", urgency: "pending", stage: "missed_call", zip: null, slot: null },
        },
        {
          type: "ai",
          speaker: "RingBack · text back",
          time: "00:13",
          text: "Hi, this is ClearFlow Plumbing—sorry we missed your call! Text back what's going on and your 5-digit zip code so we can check our nearest truck.",
          state: { leadId: "lead_plmb_0188", vertical: "plumbing", urgency: "pending", stage: "awaiting_issue", zip: null, slot: null },
        },
        {
          type: "caller",
          speaker: "Homeowner · text",
          time: "00:31",
          text: "Burst pipe under the kitchen sink, shut off main valve. 78704",
          state: { leadId: "lead_plmb_0188", vertical: "plumbing", urgency: "emergency", stage: "awaiting_window", issue: "Burst pipe under kitchen sink", zip: "78704", estJobValue: "$1,650", slot: null },
        },
        {
          type: "ai",
          speaker: "RingBack · text",
          time: "00:35",
          text: "Smart move shutting off the main. Priority emergency flagged for 78704. Reply 1 for 'Next 90-Min Emergency Truck' or 2 for 'Today 3:00 PM Window'.",
          state: { leadId: "lead_plmb_0188", vertical: "plumbing", urgency: "emergency", stage: "awaiting_window", issue: "Burst pipe under kitchen sink", zip: "78704", estJobValue: "$1,650", slot: null },
        },
        {
          type: "caller",
          speaker: "Homeowner · text",
          time: "00:51",
          text: "1 asap",
          state: { leadId: "lead_plmb_0188", vertical: "plumbing", urgency: "emergency", stage: "booked", issue: "Burst pipe under kitchen sink", zip: "78704", estJobValue: "$1,650", bookingCode: "RB-5778", slot: "Next 90-Min Emergency Truck" },
          booked: {
            code: "RB-5778",
            slot: "Next 90-Min Emergency Truck (ZIP 78704)",
            ownerSms: "[RingBack BOOKED RB-5778] EMERGENCY PLUMBING | +15125550188 | ZIP 78704 | Slot: Next 90-Min Truck | Issue: Burst pipe under kitchen sink | Est: $1,650",
          },
        },
      ],
    },
    dental: {
      business: "BrightStone Dental Studio — Scottsdale, AZ",
      steps: [
        {
          type: "system",
          speaker: "Inbound Call · Tuesday 12:22 PM",
          time: "00:00",
          text: "Missed call from +1 (480) 555-0163 during front-desk lunch rush. Short voicemail transcribed.",
          state: { leadId: "lead_dent_0163", vertical: "dental", urgency: "standard", stage: "missed_call", issue: "Single dental implant consult", zip: null, slot: null },
        },
        {
          type: "ai",
          speaker: "RingBack · text back",
          time: "00:15",
          text: "Hi, this is BrightStone Dental Studio! Sorry we missed you—we got your note about a dental implant consultation. What 5-digit zip code are you in so we can grab your preferred slot?",
          state: { leadId: "lead_dent_0163", vertical: "dental", urgency: "standard", stage: "awaiting_zip", issue: "Single dental implant consult", zip: null, slot: null },
        },
        {
          type: "caller",
          speaker: "Patient · text",
          time: "00:48",
          text: "85251, hoping to come in tomorrow morning if you have an opening",
          state: { leadId: "lead_dent_0163", vertical: "dental", urgency: "standard", stage: "awaiting_window", issue: "Single dental implant consult", zip: "85251", estJobValue: "$3,800", slot: null },
        },
        {
          type: "ai",
          speaker: "RingBack · text",
          time: "00:53",
          text: "We have a 3D scan & consult chair open tomorrow at 10:30 AM (Option 1) or Thursday at 2:00 PM (Option 2). Reply 1 or 2 to lock it in.",
          state: { leadId: "lead_dent_0163", vertical: "dental", urgency: "standard", stage: "awaiting_window", issue: "Single dental implant consult", zip: "85251", estJobValue: "$3,800", slot: null },
        },
        {
          type: "caller",
          speaker: "Patient · text",
          time: "01:09",
          text: "1 works great, thank you!",
          state: { leadId: "lead_dent_0163", vertical: "dental", urgency: "standard", stage: "booked", issue: "Single dental implant consult", zip: "85251", estJobValue: "$3,800", bookingCode: "RB-4120", slot: "Tomorrow 10:30 AM — Consultation & 3D Scan" },
          booked: {
            code: "RB-4120",
            slot: "Tomorrow 10:30 AM — Consultation & 3D Scan (ZIP 85251)",
            ownerSms: "[RingBack BOOKED RB-4120] STANDARD DENTAL | +14805550163 | ZIP 85251 | Slot: Tomorrow 10:30 AM Consult & 3D Scan | Issue: Single dental implant consult | Est: $3,800",
          },
        },
      ],
    },
  };

  let activeKey = "hvac";
  let stepIndex = 0;
  let autoTimer = null;

  const feedEl = document.getElementById("transcriptFeed");
  const jsonEl = document.getElementById("simJsonBox");
  const titleEl = document.getElementById("simBusinessTitle");
  const counterEl = document.getElementById("simStepCounter");
  const statusPillEl = document.getElementById("simStatusPill");
  const bookingCardEl = document.getElementById("simBookingCard");
  const bookingBadgeEl = document.getElementById("bookingBadge");
  const bookingCodeEl = document.getElementById("bookingCode");
  const bookingSlotEl = document.getElementById("bookingSlot");
  const ownerSmsBoxEl = document.getElementById("ownerSmsBox");
  const ownerSmsTextEl = document.getElementById("ownerSmsText");

  function plainDetails(st) {
    const rows = [
      ["Problem", st.issue || "Asking…"],
      ["ZIP code", st.zip || "Asking…"],
      ["Urgency", st.urgency === "emergency" ? "Emergency" : st.urgency === "standard" ? "Routine" : "Not known yet"],
      ["Estimated job value", st.estJobValue || "Not known yet"],
      ["Time slot", st.slot || "Not booked yet"],
    ];
    return rows.map((r) => r[0] + ": " + r[1]).join("\n");
  }

  function stopAuto() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function renderStep(step) {
    const div = document.createElement("div");
    div.className = "msg msg-" + step.type;
    const meta = document.createElement("div");
    meta.className = "msg-meta";
    const sp = document.createElement("span");
    sp.textContent = step.speaker;
    const tm = document.createElement("span");
    tm.textContent = step.time;
    meta.appendChild(sp);
    meta.appendChild(tm);
    const body = document.createElement("div");
    body.textContent = step.text;
    div.appendChild(meta);
    div.appendChild(body);
    feedEl.appendChild(div);
    feedEl.scrollTop = feedEl.scrollHeight;

    jsonEl.textContent = plainDetails(step.state);

    if (step.booked) {
      statusPillEl.textContent = "Booked";
      statusPillEl.classList.add("booked");
      bookingCardEl.classList.add("confirmed");
      bookingBadgeEl.textContent = "Confirmed Job Slot";
      bookingCodeEl.textContent = "#" + step.booked.code;
      bookingSlotEl.textContent = step.booked.slot;
      ownerSmsBoxEl.hidden = false;
      ownerSmsTextEl.textContent = step.booked.ownerSms;
    } else {
      statusPillEl.textContent = step.state.urgency === "emergency" ? "Emergency" : "Asking questions";
      statusPillEl.classList.remove("booked");
    }
  }

  function resetScenario(key) {
    stopAuto();
    activeKey = key;
    stepIndex = 0;
    const scenario = SCENARIOS[activeKey];
    titleEl.textContent = scenario.business;
    feedEl.innerHTML = "";
    counterEl.textContent = "Step 0 / " + scenario.steps.length;
    statusPillEl.textContent = "Ready";
    statusPillEl.classList.remove("booked");
    bookingCardEl.classList.remove("confirmed");
    bookingBadgeEl.textContent = "Waiting for Details";
    bookingCodeEl.textContent = "---";
    bookingSlotEl.textContent = "Step through the conversation to book the job.";
    ownerSmsBoxEl.hidden = true;
    jsonEl.textContent = "Waiting for the call…";

    document.querySelectorAll(".scenario-btn").forEach((btn) => {
      const isMatch = btn.dataset.scenario === activeKey;
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-selected", String(isMatch));
    });

    // Render first two steps automatically so the visitor sees immediate motion
    advanceStep();
    advanceStep();
  }

  function advanceStep() {
    const scenario = SCENARIOS[activeKey];
    if (stepIndex >= scenario.steps.length) {
      stopAuto();
      return;
    }
    renderStep(scenario.steps[stepIndex]);
    stepIndex += 1;
    counterEl.textContent = "Step " + stepIndex + " / " + scenario.steps.length;
    if (stepIndex >= scenario.steps.length) stopAuto();
  }

  document.querySelectorAll(".scenario-btn").forEach((btn) => {
    btn.addEventListener("click", () => resetScenario(btn.dataset.scenario));
  });
  document.getElementById("simStepBtn").addEventListener("click", () => {
    stopAuto();
    advanceStep();
  });
  document.getElementById("simAutoBtn").addEventListener("click", () => {
    stopAuto();
    const scenario = SCENARIOS[activeKey];
    if (stepIndex >= scenario.steps.length) resetScenario(activeKey);
    autoTimer = setInterval(advanceStep, 950);
  });
  document.getElementById("simResetBtn").addEventListener("click", () => resetScenario(activeKey));

  resetScenario("hvac");

  // 1b. Client-side Download ROI Summary (.md)
  const downloadRoiBtn = document.getElementById("downloadRoiSummary");
  const roiDownloadStatus = document.getElementById("roiDownloadStatus");
  if (downloadRoiBtn && missedCallsEl && avgJobValueEl && closeRateEl) {
    downloadRoiBtn.addEventListener("click", () => {
      const callsPerWeek = Number(missedCallsEl.value);
      const avgJob = Number(avgJobValueEl.value);
      const closeRatePct = Number(closeRateEl.value);
      const closeRate = closeRatePct / 100;
      const monthlyCalls = callsPerWeek * 4.33;
      const monthlyLeak = monthlyCalls * closeRate * avgJob;
      const annualLeak = monthlyLeak * 12;
      const monthlyRecovery = monthlyLeak * 0.65;
      const paybackDays = monthlyRecovery > 0 ? Math.max(1, Math.ceil((1500 / monthlyRecovery) * 30)) : 30;
      const paybackJobs = Math.max(1, Math.ceil(1500 / avgJob));
      const today = new Date().toISOString().slice(0, 10);

      const md = [
        "# RingBack AI — Missed-Call ROI Summary",
        "",
        "- **Date:** " + today,
        "- **Missed Calls / Week:** " + callsPerWeek,
        "- **Average Job Value:** " + fmtUsd(avgJob),
        "- **Callers Who Become Customers:**  " + closeRatePct + "%",
        "",
        "## Revenue Leak & Recovery Math",
        "- **Monthly Revenue Leaking to Voicemail:** " + fmtUsd(monthlyLeak),
        "- **Annual Lost Revenue (12 Months):** " + fmtUsd(annualLeak),
        "- **Est. Monthly Recovery (65% Capture):** " + fmtUsd(monthlyRecovery),
        "- **$1,500 Setup Payback Period:** " + paybackDays + (paybackDays === 1 ? " day" : " days") + " (≈ " + paybackJobs + (paybackJobs === 1 ? " recovered job)" : " recovered jobs)"),
        "",
        "---",
        "Estimate only. Made in your browser; nothing was sent to us.",
        "",
      ].join("\n");

      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "ringback-ai-roi-summary-" + today + ".txt";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (roiDownloadStatus) {
        roiDownloadStatus.textContent = "Downloaded ringback-ai-roi-summary-" + today + ".txt";
      }
    });
  }

})();
