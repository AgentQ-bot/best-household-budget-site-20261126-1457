// Seeded example household: the Chen family, two earners and one child.
// Every figure is fictional and consistent: transactions drive the dashboard,
// budgets, bills and insights, so adding or deleting a row moves every total.

export const CATEGORIES = [
  "Housing", "Groceries", "Dining out", "Transport", "Utilities",
  "Childcare", "Health", "Entertainment", "Shopping", "Insurance", "Other"
];

export const MONTHS = [
  { id: "2026-11", label: "November 2026" },
  { id: "2026-10", label: "October 2026" },
  { id: "2026-09", label: "September 2026" },
  { id: "2026-08", label: "August 2026" },
  { id: "2026-07", label: "July 2026" },
  { id: "2026-06", label: "June 2026" }
];

// Six months of history for the trend chart (income, expenses in dollars).
export const HISTORY = [
  { month: "2026-06", income: 8450, expenses: 6920 },
  { month: "2026-07", income: 8450, expenses: 7115 },
  { month: "2026-08", income: 8580, expenses: 7340 },
  { month: "2026-09", income: 8580, expenses: 6985 },
  { month: "2026-10", income: 8720, expenses: 7265 },
  { month: "2026-11", income: 8720, expenses: 0 } // November expenses come from transactions below
];

// Monthly budget limit per category (dollars).
export const BUDGET_LIMITS = {
  Housing: 2400, Groceries: 850, "Dining out": 300, Transport: 420,
  Utilities: 380, Childcare: 900, Health: 250, Entertainment: 220,
  Shopping: 350, Insurance: 310, Other: 200
};

let nextId = 1000;
function tx(date, name, category, amount, kind) {
  return { id: nextId++, date, name, category, amount, kind };
}

// November 2026 ledger. Income rows use kind "income"; spending rows "expense".
export const SEED_TRANSACTIONS = [
  tx("2026-11-01", "Salary — Maya (primary)", "Income", 5200, "income"),
  tx("2026-11-01", "Salary — Daniel (secondary)", "Income", 3520, "income"),
  tx("2026-11-01", "Rent — Maple Street apartment", "Housing", 2350, "expense"),
  tx("2026-11-02", "Weekly groceries — FreshMart", "Groceries", 186.40, "expense"),
  tx("2026-11-03", "Electricity bill", "Utilities", 112.60, "expense"),
  tx("2026-11-03", "Bus passes (2 monthly)", "Transport", 96, "expense"),
  tx("2026-11-04", "Kindergarten fees — November", "Childcare", 880, "expense"),
  tx("2026-11-05", "Dinner with friends — Noodle House", "Dining out", 74.20, "expense"),
  tx("2026-11-06", "Groceries — market run", "Groceries", 142.85, "expense"),
  tx("2026-11-07", "Home insurance premium", "Insurance", 148, "expense"),
  tx("2026-11-08", "Pharmacy — cold medicine", "Health", 38.50, "expense"),
  tx("2026-11-09", "Cinema tickets (family)", "Entertainment", 52, "expense"),
  tx("2026-11-10", "Internet + mobile bundle", "Utilities", 89.99, "expense"),
  tx("2026-11-11", "Groceries — FreshMart", "Groceries", 203.15, "expense"),
  tx("2026-11-12", "Fuel — car", "Transport", 64.30, "expense"),
  tx("2026-11-13", "Winter jackets (2)", "Shopping", 219.80, "expense"),
  tx("2026-11-14", "Coffee and pastries", "Dining out", 28.40, "expense"),
  tx("2026-11-15", "Dentist check-up", "Health", 95, "expense"),
  tx("2026-11-16", "Groceries — bulk store", "Groceries", 261.70, "expense"),
  tx("2026-11-17", "Streaming subscription", "Entertainment", 15.99, "expense"),
  tx("2026-11-18", "Water bill", "Utilities", 46.25, "expense"),
  tx("2026-11-19", "Takeaway pizza night", "Dining out", 43.60, "expense"),
  tx("2026-11-20", "Car insurance (monthly)", "Insurance", 162, "expense"),
  tx("2026-11-21", "Groceries — FreshMart", "Groceries", 174.55, "expense"),
  tx("2026-11-22", "Birthday gift — niece", "Shopping", 59.99, "expense"),
  tx("2026-11-23", "Train tickets — weekend trip", "Transport", 118, "expense"),
  tx("2026-11-24", "Household supplies", "Other", 67.35, "expense"),
  tx("2026-11-25", "Groceries — market run", "Groceries", 158.20, "expense")
];

export const SEED_GOALS = [
  { id: 1, name: "Emergency fund", target: 15000, saved: 11400, note: "Three months of essential spending" },
  { id: 2, name: "Family trip — Kyoto, spring", target: 4200, saved: 2680, note: "Flights and 6 nights, April 2027" },
  { id: 3, name: "New washing machine", target: 900, saved: 720, note: "Replace the 2018 model before it fails" },
  { id: 4, name: "Child education fund", target: 10000, saved: 3150, note: "Monthly top-up of $200" }
];

export const SEED_BILLS = [
  { id: 1, name: "Rent — Maple Street apartment", amount: 2350, dueDay: 1, category: "Housing", paid: true },
  { id: 2, name: "Electricity", amount: 112.60, dueDay: 3, category: "Utilities", paid: true },
  { id: 3, name: "Kindergarten fees", amount: 880, dueDay: 4, category: "Childcare", paid: true },
  { id: 4, name: "Home insurance", amount: 148, dueDay: 7, category: "Insurance", paid: true },
  { id: 5, name: "Internet + mobile bundle", amount: 89.99, dueDay: 10, category: "Utilities", paid: true },
  { id: 6, name: "Water", amount: 46.25, dueDay: 18, category: "Utilities", paid: true },
  { id: 7, name: "Car insurance", amount: 162, dueDay: 20, category: "Insurance", paid: true },
  { id: 8, name: "Credit card statement", amount: 684.30, dueDay: 28, category: "Other", paid: false },
  { id: 9, name: "Gym membership (family)", amount: 78, dueDay: 30, category: "Health", paid: false }
];

export function makeState() {
  return {
    month: "2026-11",
    transactions: SEED_TRANSACTIONS.map((t) => ({ ...t })),
    goals: SEED_GOALS.map((g) => ({ ...g })),
    bills: SEED_BILLS.map((b) => ({ ...b })),
    nextTxId: 2000,
    nextGoalId: 100
  };
}

export function monthTransactions(state) {
  return state.transactions.filter((t) => t.date.startsWith(state.month));
}

export function totalsFor(state) {
  const rows = monthTransactions(state);
  const income = rows.filter((t) => t.kind === "income").reduce((s, t) => s + t.amount, 0);
  const expenses = rows.filter((t) => t.kind === "expense").reduce((s, t) => s + t.amount, 0);
  const saved = income - expenses;
  const rate = income > 0 ? (saved / income) * 100 : 0;
  return { income, expenses, saved, rate };
}

export function categorySpend(state) {
  const spend = {};
  for (const c of CATEGORIES) spend[c] = 0;
  for (const t of monthTransactions(state)) {
    if (t.kind === "expense") spend[t.category] = (spend[t.category] || 0) + t.amount;
  }
  return spend;
}

export function trendSeries(state) {
  const live = totalsFor(state);
  return HISTORY.map((h) =>
    h.month === state.month ? { month: h.month, income: live.income, expenses: live.expenses } : h
  );
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export function monthLabel(id) {
  const m = MONTHS.find((x) => x.id === id);
  return m ? m.label : id;
}

export function shortMonth(id) {
  const names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const idx = Number(id.slice(5, 7)) - 1;
  return names[idx] || id;
}
