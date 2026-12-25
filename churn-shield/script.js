(() => {
  const SETUP_FEE = 3500;

  const arrSlider = document.getElementById("arrSlider");
  const churnSlider = document.getElementById("churnSlider");
  const reductionSlider = document.getElementById("reductionSlider");

  const arrDisplay = document.getElementById("arrDisplay");
  const churnDisplay = document.getElementById("churnDisplay");
  const reductionDisplay = document.getElementById("reductionDisplay");

  const arrSavedOut = document.getElementById("arrSavedOut");
  const churnBeforeOut = document.getElementById("churnBeforeOut");
  const churnAfterOut = document.getElementById("churnAfterOut");
  const nrrLiftOut = document.getElementById("nrrLiftOut");
  const roiMultipleOut = document.getElementById("roiMultipleOut");
  const churnLostOut = document.getElementById("churnLostOut");

  if (!arrSlider || !churnSlider || !reductionSlider) return;

  function fmtUsd(amount) {
    return "$" + Math.round(amount).toLocaleString("en-US");
  }

  function updateCalculator() {
    const arrMillions = parseFloat(arrSlider.value);
    const arr = arrMillions * 1_000_000;
    const churnPct = parseFloat(churnSlider.value);
    const reductionPct = parseFloat(reductionSlider.value);

    const annualChurnLost = arr * (churnPct / 100);
    const arrSaved = annualChurnLost * (reductionPct / 100);
    const nrrLiftPts = churnPct * (reductionPct / 100);
    const newChurnPct = Math.max(0, churnPct - nrrLiftPts);
    const roiMultiple = arrSaved / SETUP_FEE;

    arrDisplay.textContent = fmtUsd(arr);
    churnDisplay.textContent = churnPct.toFixed(0) + "%";
    reductionDisplay.textContent = reductionPct.toFixed(0) + "%";

    arrSavedOut.textContent = fmtUsd(arrSaved);
    churnBeforeOut.textContent = churnPct.toFixed(1) + "%";
    churnAfterOut.textContent = newChurnPct.toFixed(1) + "%";
    nrrLiftOut.textContent = "+" + nrrLiftPts.toFixed(1) + " pts";
    roiMultipleOut.textContent = roiMultiple.toFixed(1) + "x";
    churnLostOut.textContent = fmtUsd(annualChurnLost);
  }

  arrSlider.addEventListener("input", updateCalculator);
  churnSlider.addEventListener("input", updateCalculator);
  reductionSlider.addEventListener("input", updateCalculator);

  updateCalculator();
})();
