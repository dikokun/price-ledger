// Search, filter and sort state for the deal board.
// State lives in one object; every control on the page writes into it and
// calls applyFilters, so the count line and the grid always agree.
import { streetOffPct, savedVsStreet, verdictRank } from "./verdict.js";

export const filterState = {
  query: "",
  category: "All",
  store: "All",
  verdict: "All",
  maxPrice: Infinity,
  sort: "verdict",
};

export function uniqueValues(deals, key) {
  return [...new Set(deals.map((deal) => deal[key]))];
}

export function applyFilters(deals, verdictFor) {
  const q = filterState.query.trim().toLowerCase();
  const shown = deals.filter((deal) => {
    if (q && !`${deal.name} ${deal.store} ${deal.cat}`.toLowerCase().includes(q)) return false;
    if (filterState.category !== "All" && deal.cat !== filterState.category) return false;
    if (filterState.store !== "All" && deal.store !== filterState.store) return false;
    if (filterState.verdict !== "All" && verdictFor(deal) !== filterState.verdict) return false;
    if (deal.price > filterState.maxPrice) return false;
    return true;
  });
  const by = {
    verdict: (a, b) => verdictRank(a) - verdictRank(b) || streetOffPct(b) - streetOffPct(a),
    pct: (a, b) => streetOffPct(b) - streetOffPct(a),
    saved: (a, b) => savedVsStreet(b) - savedVsStreet(a),
    price: (a, b) => a.price - b.price,
  };
  return shown.sort(by[filterState.sort] || by.verdict);
}

export function boardStats(deals, verdictFor) {
  const lows = deals.filter((deal) => verdictFor(deal) === "ALL-TIME LOW").length;
  const fakes = deals.filter((deal) => verdictFor(deal).startsWith("SKIP")).length;
  const avgOff = Math.round(
    deals.reduce((sum, deal) => sum + streetOffPct(deal), 0) / deals.length
  );
  const stores = new Set(deals.map((deal) => deal.store)).size;
  return { total: deals.length, lows, fakes, avgOff, stores };
}
