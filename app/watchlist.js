// Watchlist: a shopper's shortlist with the real money it saves vs street.
// Kept in memory only (the hosted site may not set cookies), rendered into
// the sticky drawer at the foot of the page.
import { esc, usd } from "./render.js";
import { savedVsStreet } from "./verdict.js";

export const watchlist = new Set();

export function toggleWatch(id) {
  if (watchlist.has(id)) watchlist.delete(id);
  else watchlist.add(id);
  return watchlist.has(id);
}

export function watchlistHtml(deals) {
  const picked = deals.filter((deal) => watchlist.has(deal.id));
  if (picked.length === 0)
    return `<strong>Watchlist</strong> <span>Empty — tap “+ Watchlist” on any deal to total its real saving here.</span>`;
  const totalPrice = picked.reduce((sum, deal) => sum + deal.price, 0);
  const totalSaved = picked.reduce((sum, deal) => sum + savedVsStreet(deal), 0);
  const rows = picked
    .map((deal) => `<li>${esc(deal.name)} — <b>${usd(deal.price)}</b> (saves ${usd(savedVsStreet(deal))})</li>`)
    .join("");
  return `<strong>Watchlist · ${picked.length} deal${picked.length === 1 ? "" : "s"}</strong>
  <span class="watch-total"> — Total ${usd(totalPrice)} · Real saving vs street: <b>${usd(totalSaved)}</b></span>
  <ul>${rows}</ul>`;
}
