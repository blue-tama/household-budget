// DompetKeluarga — router hash, state di localStorage, dan aksi tambah/hapus.
// State awal disalin dari data.js; semua perubahan tersimpan di browser.

const STORE_KEY = "dompetkeluarga-v1";

function loadState() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed.expenses) && parsed.expenses.every((e) => typeof e.amount === "number" && e.amount > 0)) {
        return parsed;
      }
    }
  } catch (e) {
    // localStorage tidak tersedia: pakai data awal saja.
  }
  return { expenses: SEED_EXPENSES.map((e) => ({ ...e })) };
}

function saveState(state) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  } catch (e) {
    // Penyimpanan penuh atau diblokir: situs tetap jalan di memori.
  }
}

let state = loadState();
let nextId = Math.max(0, ...state.expenses.map((e) => e.id)) + 1;

function parseHash() {
  const raw = location.hash.replace(/^#\/?/, "");
  const parts = raw.split("?");
  const page = parts[0] || "";
  const query = {};
  if (parts[1]) {
    parts[1].split("&").forEach((kv) => {
      const i = kv.indexOf("=");
      if (i > 0) query[decodeURIComponent(kv.slice(0, i))] = decodeURIComponent(kv.slice(i + 1));
    });
  }
  return { page, query };
}

function navLink(page, label) {
  const current = parseHash().page;
  const active = current === page ? ' class="active"' : "";
  return '<a href="#/' + page + '"' + active + ">" + label + "</a>";
}

function render() {
  const { page, query } = parseHash();
  const view = document.getElementById("view");
  const nav = document.getElementById("nav");
  nav.innerHTML =
    navLink("", "Beranda") +
    navLink("pengeluaran", "Pengeluaran") +
    navLink("anggaran", "Anggaran") +
    navLink("tabungan", "Tabungan") +
    navLink("tips", "Tips");
  if (page === "pengeluaran") view.innerHTML = viewExpenses(state, query);
  else if (page === "anggaran") view.innerHTML = viewBudgets(state);
  else if (page === "tabungan") view.innerHTML = viewSavings(state);
  else if (page === "tips") view.innerHTML = viewTips();
  else view.innerHTML = viewDashboard(state);
  wirePage(page, query);
  drawPageCharts(page);
}

function drawPageCharts(page) {
  if (page !== "" && page !== undefined) return;
  const trend = document.getElementById("chartTrend");
  if (trend) drawBarChart(trend, MONTHLY_TREND, totalIncome());
  const donut = document.getElementById("chartDonut");
  if (donut) {
    drawDonut(
      donut,
      categoryRows(state)
        .filter((r) => r.spent > 0)
        .map((r) => ({ value: r.spent, color: r.color }))
    );
  }
}

function wirePage(page, query) {
  const form = document.getElementById("addForm");
  if (form) {
    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const data = new FormData(form);
      const label = String(data.get("label") || "").trim();
      const amount = Number(data.get("amount"));
      const date = String(data.get("date") || "2026-11-27");
      const category = String(data.get("category") || "lainnya");
      if (!label || !(amount > 0)) return;
      state.expenses.push({ id: nextId++, date, label, category, amount: Math.round(amount) });
      saveState(state);
      render();
    });
  }
  const search = document.getElementById("searchBox");
  if (search) {
    search.addEventListener("input", () => {
      const q = search.value;
      const cat = (document.getElementById("catFilter") || {}).value || "all";
      const hash = "#/pengeluaran?" + (q ? "q=" + encodeURIComponent(q) + "&" : "") + "cat=" + cat;
      history.replaceState(null, "", hash);
      render();
      const box = document.getElementById("searchBox");
      box.focus();
      box.setSelectionRange(box.value.length, box.value.length);
    });
  }
  const catFilter = document.getElementById("catFilter");
  if (catFilter) {
    catFilter.addEventListener("change", () => {
      const q = (document.getElementById("searchBox") || {}).value || "";
      const hash = "#/pengeluaran?" + (q ? "q=" + encodeURIComponent(q) + "&" : "") + "cat=" + catFilter.value;
      history.replaceState(null, "", hash);
      render();
    });
  }
  document.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-del"));
      state.expenses = state.expenses.filter((e) => e.id !== id);
      saveState(state);
      render();
    });
  });
}

window.addEventListener("hashchange", render);
render();
