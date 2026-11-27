// Detail view: one deal, cross-store comparison and its 90-day price
// history as bars. Opens as an overlay from a card, and directly from the
// hash route #/deal/<id> so screenshots and shared links land on it.
import { esc, usd } from "./render.js";
import { msrpOffPct, streetOffPct, verdictClass, verdictFor } from "./verdict.js";

export function historyBars(deal) {
  const max = Math.max(...deal.hist);
  const min = Math.min(...deal.hist);
  return deal.hist
    .map((price, i) => {
      const height = 22 + Math.round(((price - min) / Math.max(1, max - min)) * 58);
      const label = i === deal.hist.length - 1 ? "BF" : `−${(deal.hist.length - 1 - i) * 11}d`;
      return `<span class="bar${i === deal.hist.length - 1 ? " bar-now" : ""}" style="height:${height}px" title="${label}: ${usd(price)}"><i>${usd(price)}</i></span>`;
    })
    .join("");
}

export function detailHtml(deal) {
  const best = Math.min(...deal.cross.map((pair) => pair[1]));
  const rows = deal.cross
    .map(([store, price]) =>
      `<tr${price === best ? ' class="best-row"' : ""}><td>${esc(store)}${price === best ? " ★" : ""}</td><td>${usd(price)}</td><td>${price === best ? "best today" : "+" + usd(price - best)}</td></tr>`)
    .join("");
  return `<div class="sheet" role="dialog" aria-label="Deal detail">
  <button class="close" data-close="1">✕ Close</button>
  <p class="cat">${esc(deal.cat)} · Best at ${esc(deal.store)}</p>
  <h2>${esc(deal.name)}</h2>
  <p><span class="badge ${verdictClass(deal)}">${esc(verdictFor(deal))}</span></p>
  <p class="prices big"><strong>${usd(deal.price)}</strong> <span class="street">90-day street ${usd(deal.street)}</span> <s>MSRP ${usd(deal.msrp)}</s></p>
  <p class="offs"><span class="real">Real: −${streetOffPct(deal)}% vs street</span> <span class="fake">Advertised: −${msrpOffPct(deal)}% vs MSRP</span></p>
  <h3>Same product, other stores</h3>
  <table><thead><tr><th>Store</th><th>Price</th><th>Vs best</th></tr></thead><tbody>${rows}</tbody></table>
  <h3>90-day price history (street → Black Friday)</h3>
  <div class="bars">${historyBars(deal)}</div>
  <p class="note">${esc(deal.note)}</p>
  <p class="meta">Checked ${esc(deal.checked)} · Source: ${esc(deal.src)}</p>
  <p><a class="view" href="${esc(deal.url)}" rel="noopener">View Deal at ${esc(deal.store)} →</a></p>
</div>`;
}
