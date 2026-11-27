// PriceLedger entry point: merges the three data modules, builds the
// header, KPI strip, filter pills and board, and wires search, filters,
// sorting, the detail overlay (hash route #/deal/<id>) and the watchlist.
// window.__shotReady flips true once a view is on screen for screenshots.
import { DEALS } from "./data.js";
import { DEALS2 } from "./data2.js";
import { DEALS3 } from "./data3.js";
import { applyFilters, boardStats, filterState, uniqueValues } from "./filters.js";
import { boardHtml, esc } from "./render.js";
import { detailHtml } from "./detail.js";
import { toggleWatch, watchlist, watchlistHtml } from "./watchlist.js";
import { verdictFor } from "./verdict.js";

export const ALL_DEALS = [...DEALS, ...DEALS2, ...DEALS3];
const app = document.getElementById("app");
const drawer = document.getElementById("drawer");
const overlay = document.getElementById("overlay");

function pillRow(label, values, current, attr) {
  const pills = values.map((value) =>
    `<button class="pill${value === current ? " on" : ""}" data-${attr}="${esc(value)}">${esc(value)}</button>`).join("");
  return `<div class="pillrow"><span class="pilllabel">${label}</span>${pills}</div>`;
}

function headerHtml() {
  const stats = boardStats(ALL_DEALS, verdictFor);
  return `<section class="kpis">
  <div class="kpi"><b>${stats.total}</b><span>Verified Deals</span></div>
  <div class="kpi"><b>${stats.lows}</b><span>All-Time Lows</span></div>
  <div class="kpi"><b>${stats.avgOff}%</b><span>Avg Real Saving vs Street</span></div>
  <div class="kpi"><b>${stats.fakes}</b><span>Fake Markups Flagged</span></div>
  <div class="kpi"><b>${stats.stores}</b><span>Stores Compared</span></div>
</section>
<section class="controls">
  <label class="search">Search <input id="q" type="search" placeholder="Sony, Switch, SSD, mixer…"></label>
  <label class="sort">Sort <select id="sort">
    <option value="verdict">Best Verdict</option>
    <option value="pct">Highest Real % Off</option>
    <option value="saved">Most $ Saved</option>
    <option value="price">Lowest Price</option>
  </select></label>
  ${pillRow("Category", ["All", ...uniqueValues(ALL_DEALS, "cat")], filterState.category, "cat")}
  ${pillRow("Store", ["All", ...uniqueValues(ALL_DEALS, "store")], filterState.store, "store")}
  ${pillRow("Verdict", ["All", "ALL-TIME LOW", "STRONG DEAL", "ROUTINE SALE", "SKIP — FAKE MARKUP"], filterState.verdict, "verdict")}
  ${pillRow("Price", ["All", "Under $100", "Under $250"], filterState.maxPrice === Infinity ? "All" : filterState.maxPrice === 100 ? "Under $100" : "Under $250", "price")}
</section>
<p class="count" id="count"></p>
<main class="grid" id="grid"></main>`;
}

function paint() {
  const shown = applyFilters(ALL_DEALS, verdictFor);
  document.getElementById("grid").innerHTML = boardHtml(shown, watchlist);
  document.getElementById("count").textContent =
    `Showing ${shown.length} of ${ALL_DEALS.length} deals · sorted by ${document.getElementById("sort").selectedOptions[0].textContent} · prices checked 27 Nov 2026 (WIB)`;
  drawer.innerHTML = watchlistHtml(ALL_DEALS);
}

function openDetail(id) {
  const deal = ALL_DEALS.find((entry) => entry.id === id);
  if (!deal) return;
  overlay.innerHTML = detailHtml(deal);
  overlay.hidden = false;
  document.title = `${deal.name} | PriceLedger`;
}
function closeDetail() {
  overlay.hidden = true;
  overlay.innerHTML = "";
  if (location.hash.startsWith("#/deal/")) history.pushState(null, "", "#/");
  document.title = "PriceLedger — Real Black Friday Deals, Checked 27 Nov 2026";
}

function render() {
  window.__shotReady = false;
  app.innerHTML = headerHtml();
  const query = document.getElementById("q");
  query.addEventListener("input", () => { filterState.query = query.value; paint(); });
  document.getElementById("sort").addEventListener("change", (event) => {
    filterState.sort = event.target.value; paint();
  });
  app.querySelectorAll("[data-cat]").forEach((btn) => btn.addEventListener("click", () => {
    filterState.category = btn.dataset.cat; render();
  }));
  app.querySelectorAll("[data-store]").forEach((btn) => btn.addEventListener("click", () => {
    filterState.store = btn.dataset.store; render();
  }));
  app.querySelectorAll("[data-verdict]").forEach((btn) => btn.addEventListener("click", () => {
    filterState.verdict = btn.dataset.verdict; render();
  }));
  app.querySelectorAll("[data-price]").forEach((btn) => btn.addEventListener("click", () => {
    filterState.maxPrice = btn.dataset.price === "Under $100" ? 100 : btn.dataset.price === "Under $250" ? 250 : Infinity;
    render();
  }));
  paint();
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) openDetail(decodeURIComponent(match[1]));
  else closeDetailSoft();
  window.__shotReady = true;
}
function closeDetailSoft() { overlay.hidden = true; overlay.innerHTML = ""; }

document.addEventListener("click", (event) => {
  const detailBtn = event.target.closest("[data-detail]");
  if (detailBtn) { location.hash = `#/deal/${detailBtn.dataset.detail}`; return; }
  const watchBtn = event.target.closest("[data-watch]");
  if (watchBtn) { toggleWatch(watchBtn.dataset.watch); paint(); return; }
  if (event.target.closest("[data-close]") || event.target === overlay) closeDetail();
});
window.addEventListener("hashchange", render);
render();
