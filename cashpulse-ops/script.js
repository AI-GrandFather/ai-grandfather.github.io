(() => {
  const SETUP_COST = 1500;
  const overdueSlider = document.getElementById("overdueSlider");
  const quotesSlider = document.getElementById("quotesSlider");
  const rateSlider = document.getElementById("rateSlider");

  const overdueValue = document.getElementById("overdueValue");
  const quotesValue = document.getElementById("quotesValue");
  const rateValue = document.getElementById("rateValue");
  const projectedCash = document.getElementById("projectedCash");
  const arRecovered = document.getElementById("arRecovered");
  const quotesRecovered = document.getElementById("quotesRecovered");
  const roiMultiple = document.getElementById("roiMultiple");
  const paybackShare = document.getElementById("paybackShare");
  const paybackFill = document.getElementById("paybackFill");

  if (!overdueSlider || !quotesSlider || !rateSlider) return;

  const fmtUsd = (n) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(n);

  function updateCalculator() {
    const overdue = Number(overdueSlider.value);
    const quotes = Number(quotesSlider.value);
    const arRate = Number(rateSlider.value) / 100;
    const quoteRate = arRate * 0.4;

    const arUnlocked = Math.round(overdue * arRate);
    const quotesUnlocked = Math.round(quotes * quoteRate);
    const totalUnlocked = arUnlocked + quotesUnlocked;
    const roi = totalUnlocked / SETUP_COST;
    const setupSharePct = Math.min(100, (SETUP_COST / Math.max(1, totalUnlocked)) * 100);

    overdueValue.textContent = fmtUsd(overdue);
    quotesValue.textContent = fmtUsd(quotes);
    rateValue.textContent = Math.round(arRate * 100) + "%";

    projectedCash.textContent = fmtUsd(totalUnlocked);
    arRecovered.textContent = fmtUsd(arUnlocked);
    quotesRecovered.textContent = fmtUsd(quotesUnlocked);
    roiMultiple.textContent = roi.toFixed(1) + "x";
    paybackShare.textContent = setupSharePct.toFixed(1) + "% of recovery";
    paybackFill.style.width = Math.max(3, Math.min(100, setupSharePct)) + "%";
  }

  overdueSlider.addEventListener("input", updateCalculator);
  quotesSlider.addEventListener("input", updateCalculator);
  rateSlider.addEventListener("input", updateCalculator);
  updateCalculator();
})();
