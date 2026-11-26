// Small canvas charts drawn from the live ledger: no library, no network.
// Each chart reads the same state the tables show, so the pictures and the
// numbers can never disagree.

const TEAL = "#0f766e";
const AMBER = "#d97706";
const ROSE = "#be3455";
const BLUE = "#2563eb";
const GRID = "#e3ddd0";
const INK = "#1d2733";
const MUTED = "#5b6b7a";
const SLICE_COLORS = ["#0f766e", "#2563eb", "#d97706", "#be3455", "#7c5cbf", "#3d9970", "#c26d3d", "#5b8db8", "#a03d63", "#6b8e4e", "#8a8f98"];

function setupCanvas(canvas, cssWidth, cssHeight) {
  const ratio = window.devicePixelRatio || 1;
  canvas.width = cssWidth * ratio;
  canvas.height = cssHeight * ratio;
  canvas.style.width = cssWidth + "px";
  canvas.style.height = cssHeight + "px";
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  return ctx;
}

// Grouped bars: income vs expenses for each month, savings labelled on top.
export function drawTrendChart(canvas, series, shortLabel) {
  const W = 640, H = 300, padL = 52, padR = 12, padT = 26, padB = 34;
  const ctx = setupCanvas(canvas, W, H);
  const max = Math.max(...series.flatMap((s) => [s.income, s.expenses])) * 1.15;
  const plotW = W - padL - padR, plotH = H - padT - padB;
  const y = (v) => padT + plotH - (v / max) * plotH;
  ctx.font = "12px sans-serif";
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i, yy = y(v);
    ctx.strokeStyle = GRID; ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(W - padR, yy); ctx.stroke();
    ctx.fillStyle = MUTED; ctx.textAlign = "right";
    ctx.fillText("$" + Math.round(v / 1000) + "k", padL - 6, yy + 4);
  }
  const slot = plotW / series.length, barW = Math.min(26, slot / 3);
  series.forEach((s, i) => {
    const cx = padL + slot * i + slot / 2;
    ctx.fillStyle = TEAL;
    ctx.fillRect(cx - barW - 2, y(s.income), barW, padT + plotH - y(s.income));
    ctx.fillStyle = AMBER;
    ctx.fillRect(cx + 2, y(s.expenses), barW, padT + plotH - y(s.expenses));
    const saved = s.income - s.expenses;
    ctx.fillStyle = saved >= 0 ? TEAL : ROSE;
    ctx.textAlign = "center"; ctx.font = "bold 11px sans-serif";
    ctx.fillText((saved >= 0 ? "+" : "−") + "$" + Math.abs(Math.round(saved)).toLocaleString("en-US"), cx, Math.min(y(s.income), y(s.expenses)) - 6);
    ctx.font = "12px sans-serif"; ctx.fillStyle = INK;
    ctx.fillText(shortLabel(s.month), cx, H - 12);
  });
}

// Donut of spending share by category, largest first, with a centre total.
export function drawCategoryDonut(canvas, spend, money0) {
  const W = 300, H = 300;
  const ctx = setupCanvas(canvas, W, H);
  const entries = Object.entries(spend).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = entries.reduce((s, [, v]) => s + v, 0);
  const cx = W / 2, cy = H / 2, r = 118, inner = 72;
  let angle = -Math.PI / 2;
  entries.forEach(([, v], i) => {
    const sweep = (v / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, angle, angle + sweep);
    ctx.arc(cx, cy, inner, angle + sweep, angle, true);
    ctx.closePath();
    ctx.fillStyle = SLICE_COLORS[i % SLICE_COLORS.length];
    ctx.fill();
    angle += sweep;
  });
  ctx.fillStyle = INK; ctx.textAlign = "center";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText(money0(total), cx, cy + 2);
  ctx.font = "12px sans-serif"; ctx.fillStyle = MUTED;
  ctx.fillText("spent this month", cx, cy + 22);
  return entries.map(([name, v], i) => ({ name, value: v, color: SLICE_COLORS[i % SLICE_COLORS.length] }));
}

// Horizontal bars comparing each budget limit with what was spent.
export function drawBudgetBars(canvas, rows) {
  const W = 640, rowH = 34, H = rows.length * rowH + 16, padL = 118, padR = 112;
  const ctx = setupCanvas(canvas, W, H);
  const max = Math.max(...rows.flatMap((r) => [r.limit, r.spent])) * 1.08;
  const plotW = W - padL - padR;
  ctx.font = "13px sans-serif";
  rows.forEach((r, i) => {
    const yy = 10 + i * rowH;
    ctx.fillStyle = INK; ctx.textAlign = "right";
    ctx.fillText(r.name, padL - 8, yy + 16);
    ctx.fillStyle = "#eee7da";
    ctx.fillRect(padL, yy + 4, plotW, 14);
    const ratio = r.spent / r.limit;
    ctx.fillStyle = ratio > 1 ? ROSE : ratio > 0.85 ? AMBER : TEAL;
    ctx.fillRect(padL, yy + 4, Math.min(plotW, (r.spent / max) * plotW), 14);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    const lx = padL + (r.limit / max) * plotW;
    ctx.beginPath(); ctx.moveTo(lx, yy + 1); ctx.lineTo(lx, yy + 21); ctx.stroke();
    ctx.fillStyle = MUTED; ctx.textAlign = "left";
    ctx.fillText("$" + Math.round(r.spent) + " / $" + r.limit, padL + plotW + 8, yy + 16);
  });
}

export { TEAL, AMBER, ROSE, BLUE };
