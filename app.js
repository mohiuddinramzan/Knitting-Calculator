// ---------------------------------------------------------
// Knitting Machine Calculator — app logic
// ---------------------------------------------------------

const tracker = document.getElementById("tracker");
const stage = document.getElementById("stage");

let activeId = FORMULAS[0].id;

// store user-entered values per formula so switching tabs keeps them
const state = {};
FORMULAS.forEach(f => { state[f.id] = {}; });

function renderTracker() {
  tracker.innerHTML = "";
  FORMULAS.forEach(f => {
    const btn = document.createElement("div");
    btn.className = "tracker__item" + (f.id === activeId ? " active" : "");
    btn.innerHTML = `<span class="n">${f.no}</span><span>${f.title.split("(")[0].trim()}</span>`;
    btn.addEventListener("click", () => {
      activeId = f.id;
      renderTracker();
      renderStage();
    });
    tracker.appendChild(btn);
  });
}

function formatNumber(val, decimals) {
  if (val === null || val === undefined || Number.isNaN(val) || !Number.isFinite(val)) return null;
  const d = decimals === undefined ? 2 : decimals;
  // trim trailing zeros but respect requested max decimals
  return Number(val.toFixed(d)).toLocaleString("en-US", {
    maximumFractionDigits: d
  });
}

function renderStage() {
  const f = FORMULAS.find(x => x.id === activeId);
  const s = state[f.id];

  const fieldsHtml = f.inputs.map(inp => `
    <div class="field">
      <label for="in-${inp.key}">${inp.label}</label>
      <div class="input-row">
        <input type="number" inputmode="decimal" id="in-${inp.key}"
               placeholder="মান লিখুন" step="any"
               value="${s[inp.key] !== undefined ? s[inp.key] : ""}">
        <span class="unit">${inp.unit}</span>
      </div>
    </div>
  `).join("");

  const dialHtml = f.showDial ? `
    <div class="dial-wrap">
      <svg class="dial" viewBox="0 0 150 150">
        <circle cx="75" cy="75" r="66" fill="none" stroke="#2B3546" stroke-width="2"/>
        <g class="dial__ticks" id="dial-ticks"></g>
        <line id="dial-needle" class="dial__needle" x1="75" y1="75" x2="75" y2="24"
              stroke="#C98A3E" stroke-width="3" stroke-linecap="round"/>
        <circle cx="75" cy="75" r="4" fill="#C98A3E"/>
        <text x="75" y="108" text-anchor="middle" class="dial__value" id="dial-value">--</text>
        <text x="75" y="122" text-anchor="middle" class="dial__caption">GAUGE</text>
      </svg>
    </div>
  ` : "";

  stage.innerHTML = `
    <div class="card">
      <div class="card__eyebrow">সূত্র ${String(f.no).padStart(2, "0")} / 10</div>
      <h2 class="card__title">${f.title}</h2>
      <p class="card__meaning">${f.meaning}</p>
      <div class="formula-plate">${f.plate}</div>
      ${dialHtml}
      ${fieldsHtml}
      <div class="result">
        <div>
          <div class="result__label">${f.resultLabel}</div>
          <div class="result__value empty" id="result-value">মান লিখুন</div>
        </div>
        <div class="result__unit" id="result-unit">${f.resultUnit || ""}</div>
      </div>
      <div class="example-note"><b>উদাহরণ:</b> ${f.example}</div>
    </div>
  `;

  if (f.showDial) drawDialTicks();

  f.inputs.forEach(inp => {
    const el = document.getElementById(`in-${inp.key}`);
    el.addEventListener("input", () => {
      const raw = el.value;
      s[inp.key] = raw;
      calcAndRender(f, s);
    });
  });

  calcAndRender(f, s);
}

function drawDialTicks() {
  const g = document.getElementById("dial-ticks");
  if (!g) return;
  const cx = 75, cy = 75, rOuter = 66, rInner = 58;
  // dial spans 240deg starting at -210deg (i.e. from lower-left, sweeping clockwise)
  const startDeg = -210;
  const sweepDeg = 240;
  const ticks = 12;
  let html = "";
  for (let i = 0; i <= ticks; i++) {
    const deg = startDeg + (sweepDeg / ticks) * i;
    const rad = (deg * Math.PI) / 180;
    const x1 = cx + rInner * Math.cos(rad);
    const y1 = cy + rInner * Math.sin(rad);
    const x2 = cx + rOuter * Math.cos(rad);
    const y2 = cy + rOuter * Math.sin(rad);
    html += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  }
  g.innerHTML = html;
}

function updateDial(gaugeValue) {
  const needle = document.getElementById("dial-needle");
  const valText = document.getElementById("dial-value");
  if (!needle) return;

  // map gauge 0..60 onto -210deg..+30deg sweep (240deg total), clamped
  const clamped = Math.max(0, Math.min(60, gaugeValue || 0));
  const deg = -210 + (clamped / 60) * 240 + 90; // +90 because needle default points up (0deg = up)
  needle.setAttribute("transform", `rotate(${deg} 75 75)`);
  valText.textContent = gaugeValue === null ? "--" : formatNumber(gaugeValue, 1);
}

function calcAndRender(f, s) {
  const values = {};
  let allFilled = true;
  f.inputs.forEach(inp => {
    const num = parseFloat(s[inp.key]);
    if (s[inp.key] === undefined || s[inp.key] === "" || Number.isNaN(num)) {
      allFilled = false;
    }
    values[inp.key] = Number.isNaN(num) ? 0 : num;
  });

  const resultEl = document.getElementById("result-value");
  let result = null;

  if (allFilled) {
    result = f.compute(values);
  }

  if (f.showDial) {
    updateDial(allFilled ? result : null);
  }

  if (!allFilled || result === null || result === undefined) {
    resultEl.textContent = "মান লিখুন";
    resultEl.classList.add("empty");
  } else {
    const formatted = formatNumber(result, f.resultDecimals);
    resultEl.textContent = formatted === null ? "হিসাব করা যায়নি" : formatted;
    resultEl.classList.toggle("empty", formatted === null);
  }
}

renderTracker();
renderStage();
