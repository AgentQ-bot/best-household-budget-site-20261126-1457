// Hearthledger entry point: hash routing between the six pages, the month
// picker, and every button/form wiring. State lives in one object from
// data.js; each action mutates it and re-renders the current page, so the
// dashboard, charts, budgets and insights can never drift apart.

import { makeState, MONTHS, BUDGET_LIMITS } from "./data.js";
import {
  renderDashboard, mountDashboard, renderTransactions, renderBudgets,
  mountBudgets, renderGoals, renderBills, renderInsights
} from "./views.js";

const state = makeState();
const filter = { category: "All", query: "" };
const app = document.getElementById("app");
const monthSelect = document.getElementById("monthSelect");

function currentRoute() {
  const hash = location.hash.replace(/^#\/?/, "");
  return hash === "" ? "dashboard" : hash;
}

function render() {
  const route = currentRoute();
  document.querySelectorAll(".mainnav a").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === route);
  });
  if (route === "dashboard") { app.innerHTML = renderDashboard(state); mountDashboard(state); }
  else if (route === "transactions") { app.innerHTML = renderTransactions(state, filter); wireTransactions(); }
  else if (route === "budgets") { app.innerHTML = renderBudgets(state); mountBudgets(state); wireBudgets(); }
  else if (route === "goals") { app.innerHTML = renderGoals(state); wireGoals(); }
  else if (route === "bills") { app.innerHTML = renderBills(state); wireBills(); }
  else if (route === "insights") { app.innerHTML = renderInsights(state); }
  else { app.innerHTML = renderDashboard(state); mountDashboard(state); }
}

function wireTransactions() {
  const form = document.getElementById("addForm");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const date = document.getElementById("fDate").value;
    const name = document.getElementById("fName").value.trim();
    const category = document.getElementById("fCategory").value;
    const amount = Number(document.getElementById("fAmount").value);
    if (!date || !name || !(amount > 0)) return;
    state.transactions.push({
      id: state.nextTxId++, date, name, category,
      amount: Math.round(amount * 100) / 100,
      kind: category === "Income" ? "income" : "expense"
    });
    state.month = date.slice(0, 7);
    monthSelect.value = state.month;
    render();
  });
  const catSelect = document.getElementById("filterCategory");
  catSelect.addEventListener("change", () => { filter.category = catSelect.value; render(); });
  const query = document.getElementById("filterQuery");
  query.addEventListener("input", () => {
    filter.query = query.value;
    const pos = query.selectionStart;
    render();
    const again = document.getElementById("filterQuery");
    again.focus();
    again.setSelectionRange(pos, pos);
  });
  app.querySelectorAll("[data-delete]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.delete);
      state.transactions = state.transactions.filter((t) => t.id !== id);
      render();
    });
  });
}

function wireBudgets() {
  app.querySelectorAll("[data-budget-up]").forEach((btn) => {
    btn.addEventListener("click", () => { BUDGET_LIMITS[btn.dataset.budgetUp] += 25; render(); });
  });
  app.querySelectorAll("[data-budget-down]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.budgetDown;
      BUDGET_LIMITS[name] = Math.max(25, BUDGET_LIMITS[name] - 25);
      render();
    });
  });
}

function wireGoals() {
  app.querySelectorAll("[data-goal-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const id = Number(form.dataset.goalForm);
      const input = form.querySelector("[data-goal-amount]");
      const amount = Number(input.value);
      if (!(amount > 0)) return;
      const goal = state.goals.find((g) => g.id === id);
      goal.saved = Math.min(goal.target, goal.saved + amount);
      render();
    });
  });
  const newForm = document.getElementById("newGoalForm");
  newForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = document.getElementById("gName").value.trim();
    const target = Number(document.getElementById("gTarget").value);
    const saved = Number(document.getElementById("gSaved").value) || 0;
    const note = document.getElementById("gNote").value.trim() || "A new household goal";
    if (!name || !(target > 0)) return;
    state.goals.push({ id: state.nextGoalId++, name, target, saved: Math.min(saved, target), note });
    render();
  });
}

function wireBills() {
  app.querySelectorAll("[data-bill-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bill = state.bills.find((b) => b.id === Number(btn.dataset.billToggle));
      bill.paid = !bill.paid;
      render();
    });
  });
}

monthSelect.innerHTML = MONTHS.map((m) => `<option value="${m.id}">${m.label}</option>`).join("");
monthSelect.value = state.month;
monthSelect.addEventListener("change", () => { state.month = monthSelect.value; render(); });
window.addEventListener("hashchange", render);
render();
