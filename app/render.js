// Card and board rendering for PriceLedger. Every value is escaped before
// it reaches the page; prices use tabular formatting from style.css.
import { msrpOffPct, savedVsStreet, streetOffPct, verdictClass, verdictFor } from "./verdict.js";

export const esc = (value) =>
  String(value).replace(/[&<>"']/g, (ch) => `&#${ch.charCodeAt(0)};`);
export const usd = (n) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });

export function crossStrip(deal) {
  const best = Math.min(...deal.cross.map((pair) => pair[1]));
  return deal.cross
    .map(([store, price]) =>
      `<span class="cross${price === best ? " cross-best" : ""}">${esc(store)} ${usd(price)}${price === best ? " ★ best" : ""}</span>`)
    .join("");
}

export function dealCard(deal, watched) {
  const v = verdictFor(deal);
  return `<article class="card" data-id="${esc(deal.id)}">
  <div class="card-top"><span class="cat">${esc(deal.cat)}</span><span class="badge ${verdictClass(deal)}">${esc(v)}</span></div>
  <h3>${esc(deal.name)}</h3>
  <p class="prices"><strong>${usd(deal.price)}</strong> <span class="street">street ${usd(deal.street)}</span> <s>MSRP ${usd(deal.msrp)}</s></p>
  <p class="offs"><span class="real">−${streetOffPct(deal)}% vs street (save ${usd(savedVsStreet(deal))})</span> <span class="fake">ad says −${msrpOffPct(deal)}% vs MSRP</span></p>
  <p class="crossrow">${crossStrip(deal)}</p>
  <p class="note">${esc(deal.note)}</p>
  <p class="meta">Best at ${esc(deal.store)} · Checked ${esc(deal.checked)} · Source: ${esc(deal.src)}</p>
  <p class="actions"><a class="view" href="${esc(deal.url)}" rel="noopener">View Deal at ${esc(deal.store)} →</a>
  <button class="detail-btn" data-detail="${esc(deal.id)}">Compare + History</button>
  <button class="watch-btn" data-watch="${esc(deal.id)}">${watched ? "✓ Watching" : "+ Watchlist"}</button></p>
</article>`;
}

export function boardHtml(deals, watchedIds) {
  if (deals.length === 0)
    return `<p class="empty">No deal matches those filters. Clear a pill or widen the price cap.</p>`;
  return deals.map((deal) => dealCard(deal, watchedIds.has(deal.id))).join("");
}
