// Honest Verdict math for PriceLedger.
// Retailers advertise against MSRP. We judge against the 90-day street price:
//   streetOff = how far the BF price sits under what people actually paid
//   msrpOff   = the retailer's advertised discount against list
// A big msrpOff with a tiny streetOff is a fake markup: the "sale" is the
// everyday price wearing a Black Friday costume.
export function streetOffPct(deal) {
  return Math.round((1 - deal.price / deal.street) * 100);
}
export function msrpOffPct(deal) {
  return Math.round((1 - deal.price / deal.msrp) * 100);
}
export function savedVsStreet(deal) {
  return Math.max(0, Math.round((deal.street - deal.price) * 100) / 100);
}
export function isAllTimeLow(deal) {
  const earlier = deal.hist.slice(0, -1);
  return earlier.length > 0 && deal.price <= Math.min(...earlier);
}
export function verdictFor(deal) {
  const off = streetOffPct(deal);
  const advertised = msrpOffPct(deal);
  if (off < 8 && advertised >= 24) return "SKIP — FAKE MARKUP";
  if (isAllTimeLow(deal) && off >= 12) return "ALL-TIME LOW";
  if (off >= 15) return "STRONG DEAL";
  if (off >= 5) return "ROUTINE SALE";
  return "SKIP — FAKE MARKUP";
}
export function verdictClass(deal) {
  const v = verdictFor(deal);
  if (v.startsWith("ALL-TIME")) return "v-low";
  if (v.startsWith("STRONG")) return "v-strong";
  if (v.startsWith("ROUTINE")) return "v-routine";
  return "v-skip";
}
export function verdictRank(deal) {
  const v = verdictFor(deal);
  if (v.startsWith("ALL-TIME")) return 0;
  if (v.startsWith("STRONG")) return 1;
  if (v.startsWith("ROUTINE")) return 2;
  return 3;
}
export function bestCrossPrice(deal) {
  return Math.min(...deal.cross.map((pair) => pair[1]));
}
