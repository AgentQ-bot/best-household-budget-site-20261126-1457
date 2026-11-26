// One render function per page. Each returns HTML built from the live state;
// main.js wires the buttons after inserting it, and every control re-renders
// from the same ledger, so totals, bars and charts always agree.

import {
  CATEGORIES, BUDGET_LIMITS, totalsFor, categorySpend, trendSeries,
  monthTransactions, money, money0, monthLabel, shortMonth
} from "./data.js";
import { drawTrendChart, drawCategoryDonut, drawBudgetBars } from "./charts.js";

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function head(title, intro) {
  return `<div class="page-head"><h1>${title}</h1><p>${intro}</p></div>`;
}

function barClass(ratio) {
  return ratio > 1 ? "bar over" : ratio > 0.85 ? "bar warn" : "bar";
}

export function renderDashboard(state) {
  const t = totalsFor(state);
  const spend = categorySpend(state);
  const topCats = Object.entries(spend).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const recent = [...monthTransactions(state)].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const rateNote = t.rate >= 20
    ? `<span class="up">On target</span> — at or above the 20% savings rule of thumb.`
    : `<span class="down">Below target</span> — the rule of thumb is 20% of income.`;
  return `
  ${head("Dashboard — " + monthLabel(state.month), "The Chen household at a glance: two incomes, one ledger. Every number below comes from the transactions list, so it stays true when you add or remove an entry.")}
  <section class="grid grid-4" aria-label="Key figures">
    <article class="card"><div class="kpi-label">Income</div><div class="kpi-value">${money0(t.income)}</div><div class="kpi-note">Two salaries, paid on the 1st</div></article>
    <article class="card"><div class="kpi-label">Expenses</div><div class="kpi-value">${money0(t.expenses)}</div><div class="kpi-note">${monthTransactions(state).filter((x) => x.kind === "expense").length} spending entries this month</div></article>
    <article class="card"><div class="kpi-label">Left to save</div><div class="kpi-value">${money0(t.saved)}</div><div class="kpi-note">Income minus expenses</div></article>
    <article class="card"><div class="kpi-label">Savings rate</div><div class="kpi-value">${t.rate.toFixed(1)}%</div><div class="kpi-note">${rateNote}</div></article>
  </section>
  <section class="grid grid-2" style="margin-top:16px">
    <article class="card">
      <h2>Six-month trend</h2>
      <canvas class="chart" id="trendChart" role="img" aria-label="Bar chart of income and expenses for the last six months"></canvas>
      <div class="legend"><span><i style="background:#0f766e"></i>Income</span><span><i style="background:#d97706"></i>Expenses</span><span>Label = saved that month</span></div>
      <p class="muted">November updates live as you edit transactions. <a href="#/insights">See what drives the pattern →</a></p>
    </article>
    <article class="card">
      <h2>Where the money went</h2>
      <div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center">
        <canvas class="chart" id="donutChart" style="width:300px" role="img" aria-label="Donut chart of spending by category"></canvas>
        <div style="flex:1;min-width:190px">
          <table><thead><tr><th>Top categories</th><th class="num">Spent</th><th class="num">Share</th></tr></thead>
          <tbody>${topCats.map(([name, v]) => `<tr><td>${esc(name)}</td><td class="num">${money0(v)}</td><td class="num">${((v / t.expenses) * 100).toFixed(1)}%</td></tr>`).join("")}</tbody></table>
          <p class="muted"><a href="#/budgets">Compare each category with its budget →</a></p>
        </div>
      </div>
    </article>
  </section>
  <section class="grid grid-2" style="margin-top:16px">
    <article class="card">
      <h2>Still to pay this month</h2>
      ${unpaid.length ? unpaid.map((b) => `<div class="bill-row"><div><strong>${esc(b.name)}</strong><div class="due">Due on the ${b.dueDay}th · ${esc(b.category)}</div></div><strong>${money(b.amount)}</strong></div>`).join("") + `<p class="muted">Total still due: <strong>${money(unpaidTotal)}</strong>. <a href="#/bills">Open the bills list →</a></p>` : `<p>All bills are paid. Nothing is due.</p>`}
    </article>
    <article class="card">
      <h2>Latest entries</h2>
      <table><thead><tr><th>Date</th><th>Entry</th><th class="num">Amount</th></tr></thead>
      <tbody>${recent.map((r) => `<tr><td>${r.date.slice(5)}</td><td>${esc(r.name)}</td><td class="num">${r.kind === "income" ? "+" : "−"}${money(r.amount)}</td></tr>`).join("")}</tbody></table>
      <p class="muted"><a href="#/transactions">Add, filter or delete entries →</a></p>
    </article>
  </section>`;
}

export function mountDashboard(state) {
  const trend = document.getElementById("trendChart");
  if (trend) drawTrendChart(trend, trendSeries(state), shortMonth);
  const donut = document.getElementById("donutChart");
  if (donut) drawCategoryDonut(donut, categorySpend(state), money0);
}

export function renderTransactions(state, filter) {
  const rows = [...monthTransactions(state)].sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
  const shown = rows.filter((r) =>
    (filter.category === "All" || r.category === filter.category || (filter.category === "Income" && r.kind === "income")) &&
    (filter.query === "" || r.name.toLowerCase().includes(filter.query.toLowerCase()))
  );
  const shownTotal = shown.reduce((s, r) => s + (r.kind === "income" ? r.amount : -r.amount), 0);
  const t = totalsFor(state);
  const catOptions = ["All", "Income", ...CATEGORIES].map((c) => `<option value="${esc(c)}" ${c === filter.category ? "selected" : ""}>${esc(c)}</option>`).join("");
  const addCats = ["Income", ...CATEGORIES].map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
  return `
  ${head("Transactions — " + monthLabel(state.month), "Every salary and purchase in one list. Add an entry, delete one, or filter by category: the dashboard, budgets and insights recompute from this list immediately.")}
  <section class="card">
    <h2>Add an entry</h2>
    <form id="addForm" class="form-grid">
      <label>Date <input type="date" id="fDate" value="${state.month}-15" required></label>
      <label>Name <input type="text" id="fName" placeholder="e.g. Groceries — FreshMart" required></label>
      <label>Category <select id="fCategory">${addCats}</select></label>
      <label>Amount ($) <input type="number" id="fAmount" min="0.01" step="0.01" placeholder="0.00" required></label>
      <div><button type="submit">Add entry</button></div>
    </form>
    <p class="muted">Choose “Income” for money coming in; every other category is spending. Amounts are entered as positive numbers.</p>
  </section>
  <section class="card" style="margin-top:16px">
    <div class="controls">
      <label>Category <select id="filterCategory">${catOptions}</select></label>
      <label>Search <input type="search" id="filterQuery" value="${esc(filter.query)}" placeholder="Search names…"></label>
      <span class="muted">Showing ${shown.length} of ${rows.length} entries · net of shown: <strong>${money(shownTotal)}</strong> · month balance: <strong>${money(t.saved)}</strong></span>
    </div>
    <table>
      <thead><tr><th>Date</th><th>Entry</th><th class="hide-phone">Category</th><th class="num">Amount</th><th><span class="hide-phone">Remove</span></th></tr></thead>
      <tbody>${shown.map((r) => `<tr><td>${r.date}</td><td>${esc(r.name)}</td><td class="hide-phone"><span class="tag ${r.kind === "income" ? "" : "blue"}">${esc(r.category)}</span></td><td class="num">${r.kind === "income" ? "+" : "−"}${money(r.amount)}</td><td><button class="danger" data-delete="${r.id}" aria-label="Delete ${esc(r.name)}">Delete</button></td></tr>`).join("") || `<tr><td colspan="5">No entries match this filter.</td></tr>`}</tbody>
    </table>
  </section>`;
}

export function renderBudgets(state) {
  const spend = categorySpend(state);
  const rows = CATEGORIES.map((name) => ({ name, spent: spend[name] || 0, limit: BUDGET_LIMITS[name] }));
  const totalLimit = rows.reduce((s, r) => s + r.limit, 0);
  const totalSpent = rows.reduce((s, r) => s + r.spent, 0);
  const over = rows.filter((r) => r.spent > r.limit);
  return `
  ${head("Budgets — " + monthLabel(state.month), "A monthly limit for each spending category, set from the household's last six months. The bar fills as transactions land; amber means 85% used, red means over the limit.")}
  ${over.length ? `<div class="notice"><strong>${over.map((r) => esc(r.name)).join(", ")}</strong> ${over.length === 1 ? "is" : "are"} over budget this month. See <a href="#/insights">Insights</a> for what to trim.</div>` : `<div class="notice">No category is over budget. Total planned: <strong>${money0(totalLimit)}</strong>, spent so far: <strong>${money0(totalSpent)}</strong>.</div>`}
  <section class="card">
    <h2>Spent against limit</h2>
    <canvas class="chart" id="budgetChart" role="img" aria-label="Bars comparing spending with the budget limit for each category"></canvas>
    <p class="muted">The black tick is the limit. Housing and childcare are fixed costs; groceries and dining out are where the household can still move the needle.</p>
  </section>
  <section class="grid grid-3" style="margin-top:16px">
    ${rows.map((r) => {
      const ratio = r.spent / r.limit;
      const left = r.limit - r.spent;
      return `<article class="card">
        <div class="row-between"><h3>${esc(r.name)}</h3><span class="tag ${ratio > 1 ? "rose" : ratio > 0.85 ? "amber" : ""}">${Math.round(ratio * 100)}% used</span></div>
        <div class="goal-amount">${money0(r.spent)} <span class="muted" style="font-size:14px">of ${money0(r.limit)}</span></div>
        <div class="${barClass(ratio)}"><span style="width:${Math.min(100, ratio * 100)}%"></span></div>
        <p class="muted">${left >= 0 ? money0(left) + " left this month" : money0(-left) + " over the limit"}</p>
        <div class="controls" style="margin:0">
          <button class="ghost small" data-budget-down="${esc(r.name)}">− $25 limit</button>
          <button class="ghost small" data-budget-up="${esc(r.name)}">+ $25 limit</button>
        </div>
      </article>`;
    }).join("")}
  </section>`;
}

export function mountBudgets(state) {
  const canvas = document.getElementById("budgetChart");
  if (!canvas) return;
  const spend = categorySpend(state);
  drawBudgetBars(canvas, CATEGORIES.map((name) => ({ name, spent: spend[name] || 0, limit: BUDGET_LIMITS[name] })));
}

export function renderGoals(state) {
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  return `
  ${head("Savings goals", "Four goals the household is funding from the monthly surplus. Add a contribution and the progress bar, the remaining amount and the months-to-go estimate update at once.")}
  <div class="notice">Across all goals: <strong>${money0(totalSaved)}</strong> saved of <strong>${money0(totalTarget)}</strong> (${Math.round((totalSaved / totalTarget) * 100)}%). This month's surplus is <strong>${money0(totalsFor(state).saved)}</strong>.</div>
  <section class="grid grid-2">
    ${state.goals.map((g) => {
      const ratio = g.saved / g.target;
      const left = g.target - g.saved;
      const monthly = 250;
      const months = left > 0 ? Math.ceil(left / monthly) : 0;
      return `<article class="card">
        <div class="goal-head"><h3>${esc(g.name)}</h3><span class="tag ${ratio >= 1 ? "" : ratio >= 0.7 ? "blue" : "amber"}">${Math.round(ratio * 100)}%</span></div>
        <p class="muted">${esc(g.note)}</p>
        <div class="goal-amount">${money0(g.saved)} <span class="muted" style="font-size:14px">of ${money0(g.target)}</span></div>
        <div class="${barClass(ratio)}"><span style="width:${Math.min(100, ratio * 100)}%"></span></div>
        <p class="muted">${left > 0 ? `${money0(left)} to go — about ${months} month${months === 1 ? "" : "s"} at $250 a month` : "Goal reached. Well done."}</p>
        <form class="controls" data-goal-form="${g.id}" style="margin:0">
          <label>Add ($) <input type="number" min="1" step="1" value="50" data-goal-amount="${g.id}" style="width:110px"></label>
          <button type="submit" class="small">Add contribution</button>
        </form>
      </article>`;
    }).join("")}
  </section>
  <section class="card" style="margin-top:16px">
    <h2>Start a new goal</h2>
    <form id="newGoalForm" class="form-grid">
      <label>Goal name <input type="text" id="gName" placeholder="e.g. Bicycle for school run" required></label>
      <label>Target ($) <input type="number" id="gTarget" min="10" step="10" placeholder="500" required></label>
      <label>Already saved ($) <input type="number" id="gSaved" min="0" step="1" value="0"></label>
      <label>Note <input type="text" id="gNote" placeholder="Why this goal matters"></label>
      <div><button type="submit">Create goal</button></div>
    </form>
  </section>`;
}

export function renderBills(state) {
  const paid = state.bills.filter((b) => b.paid);
  const due = state.bills.filter((b) => !b.paid);
  const dueTotal = due.reduce((s, b) => s + b.amount, 0);
  const row = (b) => `<div class="bill-row">
      <div><strong>${esc(b.name)}</strong><div class="due">Due on the ${b.dueDay}th · ${esc(b.category)} · ${b.paid ? "Paid" : "Not paid yet"}</div></div>
      <div style="display:flex;gap:10px;align-items:center"><strong>${money(b.amount)}</strong>
      <button class="${b.paid ? "ghost" : ""} small" data-bill-toggle="${b.id}">${b.paid ? "Mark unpaid" : "Mark paid"}</button></div>
    </div>`;
  return `
  ${head("Bills — " + monthLabel(state.month), "The fixed costs that leave the account every month, in due-date order. Mark a bill paid when it clears and the amount still due updates everywhere.")}
  <div class="notice">${due.length ? `<strong>${money(dueTotal)}</strong> is still due this month across ${due.length} bill${due.length === 1 ? "" : "s"}. Keep that much aside before spending on anything flexible.` : "Every bill for this month is paid."}</div>
  <section class="grid grid-2">
    <article class="card"><h2>Still to pay</h2>${due.length ? due.map(row).join("") : "<p>Nothing outstanding.</p>"}</article>
    <article class="card"><h2>Already paid</h2>${paid.length ? paid.map(row).join("") : "<p>Nothing paid yet.</p>"}</article>
  </section>
  <section class="card" style="margin-top:16px">
    <h2>Fixed costs in context</h2>
    <p>Rent (${money(2350)}), kindergarten (${money(880)}) and insurance (${money(310)} for home and car) make up most of the fixed bill load. Together with utilities they are the household's floor: about <strong>${money0(2350 + 880 + 310 + 249)}</strong> leaves the account before any flexible spending. That is why the <a href="#/budgets">budget limits</a> protect groceries and transport next, and treat dining out and shopping as the adjustable part.</p>
  </section>`;
}

export function renderInsights(state) {
  const t = totalsFor(state);
  const spend = categorySpend(state);
  const rows = CATEGORIES.map((name) => ({ name, spent: spend[name] || 0, limit: BUDGET_LIMITS[name] }))
    .sort((a, b) => b.spent - a.spent);
  const top = rows[0];
  const over = rows.filter((r) => r.spent > r.limit);
  const nearLimit = rows.filter((r) => r.spent <= r.limit && r.spent / r.limit > 0.85);
  const groceries = spend["Groceries"] || 0;
  const dining = spend["Dining out"] || 0;
  const fixed = (spend["Housing"] || 0) + (spend["Childcare"] || 0) + (spend["Insurance"] || 0) + (spend["Utilities"] || 0);
  const fixedShare = t.expenses ? (fixed / t.expenses) * 100 : 0;
  const groceryTrips = monthTransactions(state).filter((x) => x.category === "Groceries").length;
  return `
  ${head("Insights — " + monthLabel(state.month), "Plain-language readings of the same ledger: what is fixed, what is flexible, and the one or two changes that would move the savings rate most.")}
  <section class="grid grid-2">
    <article class="card">
      <h2>The headline</h2>
      <div class="callout ${t.rate >= 20 ? "" : "amber"}">
        <p><strong>Savings rate ${t.rate.toFixed(1)}%</strong> — ${money0(t.saved)} kept from ${money0(t.income)} of income.</p>
        <p>${t.rate >= 20 ? "That clears the 20% rule of thumb. The surplus can fund the goals page without touching the emergency fund." : "That is under the 20% rule of thumb. Trimming the largest flexible category would close the gap fastest."}</p>
      </div>
      <p>Fixed costs (housing, childcare, insurance, utilities) take <strong>${money0(fixed)}</strong>, ${fixedShare.toFixed(0)}% of all spending. The remaining ${money0(t.expenses - fixed)} is where choices live.</p>
    </article>
    <article class="card">
      <h2>Biggest category</h2>
      <p><strong>${esc(top.name)}</strong> leads at ${money0(top.spent)} (${((top.spent / t.expenses) * 100).toFixed(1)}% of spending), against a ${money0(top.limit)} limit.</p>
      <p>Groceries came to ${money0(groceries)} across ${groceryTrips} shops — about ${money0(groceries / Math.max(1, groceryTrips))} a trip. Dining out added ${money0(dining)}. Food in total is ${money0(groceries + dining)}, ${(((groceries + dining) / t.expenses) * 100).toFixed(0)}% of spending.</p>
    </article>
  </section>
  <section class="grid grid-2" style="margin-top:16px">
    <article class="card">
      <h2>Watch list</h2>
      ${over.length ? over.map((r) => `<div class="callout rose" style="margin-bottom:10px"><p><strong>${esc(r.name)}</strong> is ${money0(r.spent - r.limit)} over its ${money0(r.limit)} limit. <a href="#/transactions">Review those entries →</a></p></div>`).join("") : `<p>No category is over its limit this month.</p>`}
      ${nearLimit.length ? nearLimit.map((r) => `<div class="callout amber" style="margin-bottom:10px"><p><strong>${esc(r.name)}</strong> has used ${Math.round((r.spent / r.limit) * 100)}% of its limit with ${money0(r.limit - r.spent)} left.</p></div>`).join("") : ""}
      <p class="muted">Limits can be adjusted on the <a href="#/budgets">Budgets page</a>; every insight here follows the ledger, so it changes as entries change.</p>
    </article>
    <article class="card">
      <h2>What would help most</h2>
      <p>Cutting dining out by a third would free about <strong>${money0(dining / 3)}</strong> a month — enough to finish the washing-machine goal ${Math.max(1, Math.round((900 - 720) / Math.max(1, dining / 3)))} month sooner. One fewer bulk grocery trip a month saves roughly <strong>${money0(groceries / Math.max(1, groceryTrips))}</strong>.</p>
      <p>At this month's surplus of ${money0(t.saved)}, the emergency fund reaches its ${money0(15000)} target in about <strong>${Math.max(1, Math.ceil((15000 - 11400) / Math.max(1, t.saved)))} months</strong> if the whole surplus went there; split with the Kyoto trip, both finish inside a year. <a href="#/goals">Adjust the split on the Goals page →</a></p>
    </article>
  </section>
  <section class="card" style="margin-top:16px">
    <h2>Category ranking</h2>
    <table><thead><tr><th>Category</th><th class="num">Spent</th><th class="num">Limit</th><th class="num">Used</th><th class="hide-phone">Reading</th></tr></thead>
    <tbody>${rows.map((r) => `<tr><td>${esc(r.name)}</td><td class="num">${money0(r.spent)}</td><td class="num">${money0(r.limit)}</td><td class="num">${Math.round((r.spent / r.limit) * 100)}%</td><td class="hide-phone">${r.spent > r.limit ? `<span class="down">Over budget</span>` : r.spent / r.limit > 0.85 ? `<span style="color:#b45309;font-weight:700">Near the limit</span>` : `<span class="up">Comfortable</span>`}</td></tr>`).join("")}</tbody></table>
  </section>`;
}
