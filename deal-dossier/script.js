// DealDossier Ops — Interactive Calculator & Sample IC Memo Switcher (Zero Dependencies)
(function () {
  const fmtCurrency = (n) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);

  const fmtInt = (n) => new Intl.NumberFormat("en-US").format(Math.round(n));

  // ---------- ROI Calculator ----------
  const dealsInput = document.getElementById("dealsPerMonth");
  const hoursInput = document.getElementById("hoursPerDeal");
  const costInput = document.getElementById("hourlyCost");

  const dealsVal = document.getElementById("dealsPerMonthVal");
  const hoursVal = document.getElementById("hoursPerDealVal");
  const costVal = document.getElementById("hourlyCostVal");

  const outSavings = document.getElementById("outAnnualSavings");
  const outPayback = document.getElementById("outPayback");
  const outHours = document.getElementById("outHoursSaved");
  const outExtra = document.getElementById("outExtraDeals");

  function updateCalculator() {
    const dealsPerMonth = Number(dealsInput.value);
    const hoursPerDeal = Number(hoursInput.value);
    const hourlyCost = Number(costInput.value);

    dealsVal.textContent = dealsPerMonth + " deals";
    hoursVal.textContent = hoursPerDeal.toFixed(1) + " hrs";
    costVal.textContent = "$" + hourlyCost + " / hr";

    const annualHoursCurrent = dealsPerMonth * 12 * hoursPerDeal;
    const hoursSaved = annualHoursCurrent * 0.85;
    const annualSavings = hoursSaved * hourlyCost;
    const postReviewHoursPerDeal = hoursPerDeal * 0.15;
    const extraDeals = hoursSaved / postReviewHoursPerDeal;
    const paybackWeeks = annualSavings > 0 ? (5000 / annualSavings) * 52 : 0;

    outSavings.textContent = fmtCurrency(annualSavings);
    outHours.textContent = fmtInt(hoursSaved) + " hrs";
    outExtra.textContent = "+" + fmtInt(extraDeals) + " deals";
    outPayback.textContent =
      "Payback on $5,000 setup: ~" + Math.max(0.5, paybackWeeks).toFixed(1) + " weeks";
  }

  if (dealsInput && hoursInput && costInput) {
    [dealsInput, hoursInput, costInput].forEach((el) =>
      el.addEventListener("input", updateCalculator)
    );
    updateCalculator();
  }

  // ---------- Sample IC Memo Switcher ----------
  const sampleDeals = {
    pursue: {
      title: "Sunbelt Commercial HVAC Services",
      meta: "DD-001 · HVAC Roll-Up (Operating) · Dallas, TX · Source: Broker listing",
      verdict: "PURSUE",
      badgeClass: "verdict-pursue",
      score: "Score: 93 / 100",
      rationale:
        "Passes every rule. Cash flow covers the loan payments 2.17 times, with a low risk of losing key customers. Next step: sign the NDA.",
      ask: "$4,800,000",
      mult: "3.87x EBITDA",
      ebitda: "$1,240,000",
      sde: "20.0% margin · SDE $1.39M",
      dscr: "2.17x",
      debt: "75% LTV @ 8.75% / 10yr",
      coc: "52.8%",
      equity: "$1.20M purchase equity",
      flags: [
        {
          cls: "flag-ok",
          html: "<strong>CLEAN:</strong> No warnings. Top customer 9%, Owner Dependency Low, 62% recurring maintenance revenue.",
        },
      ],
      actions: [
        "Sign the NDA and ask for 3 years of tax returns and monthly results.",
        "Review the reply to the broker (never sent without you).",
        "Prepare a first offer based on the last 12 months of earnings.",
      ],
    },
    diligence: {
      title: "Pacific Coast Residential Plumbing",
      meta: "DD-008 · Home Services (Operating) · Phoenix, AZ · Source: Broker listing",
      verdict: "LOOK CLOSER",
      badgeClass: "verdict-diligence",
      score: "Score: 66 / 100",
      rationale:
        "Cash flow covers the loan payments 1.65 times, but there are 2 warnings to work through with the seller first.",
      ask: "$3,400,000",
      mult: "4.44x EBITDA",
      ebitda: "$765,000",
      sde: "15.0% margin · SDE $940k",
      dscr: "1.65x",
      debt: "80% LTV @ 9.25% / 10yr",
      coc: "40.0%",
      equity: "$680k purchase equity",
      flags: [
        {
          cls: "flag-warn",
          html: "<strong>[WARNING] OWNER DEPENDENCY:</strong> Founder holds master plumbing license and runs daily dispatch.",
        },
        {
          cls: "flag-warn",
          html: "<strong>[WARNING] RECURRING REVENUE:</strong> Only 22% of sales repeat each year. Your rule asks for 40%.",
        },
      ],
      actions: [
        "Confirm the license can transfer and the seller will stay for 12 months.",
        "Review the questions written for the broker, then send them.",
        "Check the deal still works if sales fall 15%.",
      ],
    },
    pass: {
      title: "Apex Cold-Chain Logistics LLC",
      meta: "DD-004 · Specialty Logistics (Operating) · Atlanta, GA · Source: Off-market",
      verdict: "PASS",
      badgeClass: "verdict-pass",
      score: "Score: 42 / 100",
      rationale:
        "One serious problem and one warning. The deal doesn’t meet your rules at the $5.20M asking price.",
      ask: "$5,200,000",
      mult: "4.64x EBITDA",
      ebitda: "$1,120,000",
      sde: "13.3% margin · SDE $1.25M",
      dscr: "1.48x",
      debt: "75% LTV @ 9.00% / 10yr",
      coc: "22.1%",
      equity: "$1.30M purchase equity",
      flags: [
        {
          cls: "flag-crit",
          html: "<strong>[CRITICAL] CONCENTRATION:</strong> One grocery customer brings 34% of sales. Your limit is 25%.",
        },
        {
          cls: "flag-warn",
          html: "<strong>[WARNING] THIN MARGIN:</strong> 13.3% margin, plus $240k a year to replace trucks.",
        },
      ],
      actions: [
        "Note the reason and give the broker clear, friendly feedback.",
        "Review the polite no written for the broker.",
        "Look again if that customer falls below 20% of sales, or the price drops.",
      ],
    },
  };

  const tabs = document.querySelectorAll(".memo-tab");
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const key = tab.getAttribute("data-deal");
      const d = sampleDeals[key];
      if (!d) return;

      tabs.forEach((t) => {
        t.classList.remove("active");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("active");
      tab.setAttribute("aria-selected", "true");

      document.getElementById("memoTitle").textContent = d.title;
      document.getElementById("memoMeta").textContent = d.meta;
      const badge = document.getElementById("memoBadge");
      badge.textContent = d.verdict;
      badge.className = "verdict-badge " + d.badgeClass;
      document.getElementById("memoScore").textContent = d.score;
      document.getElementById("memoRationale").textContent = d.rationale;
      document.getElementById("mkAsk").textContent = d.ask;
      document.getElementById("mkMult").textContent = d.mult;
      document.getElementById("mkEbitda").textContent = d.ebitda;
      document.getElementById("mkSde").textContent = d.sde;
      document.getElementById("mkDscr").textContent = d.dscr;
      document.getElementById("mkDebt").textContent = d.debt;
      document.getElementById("mkCoc").textContent = d.coc;
      document.getElementById("mkEquity").textContent = d.equity;

      const flagsEl = document.getElementById("memoFlags");
      flagsEl.innerHTML = d.flags
        .map((f) => '<li class="' + f.cls + '">' + f.html + "</li>")
        .join("");

      const actionsEl = document.getElementById("memoActions");
      actionsEl.innerHTML = d.actions.map((a) => "<li>" + a + "</li>").join("");
    });
  });
})();
