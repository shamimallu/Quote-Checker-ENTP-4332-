// Location pricing for the Quote Checker. Safe to use in the browser: the big ZIP table
// stays on the server (see area-lookup.ts).

export type AreaPricing = {
  zip: string;
  areaName: string; // a metro area, or the state when the ZIP is outside one
  level: "metro" | "state";
  percent: number; // construction wages compared with the US average; negative is cheaper
  period: string; // when the wages were measured, like "May 2025"
};

// A ZIP at the end of an address ("12 Oak St, Austin, TX 78701") or on its own. Only the
// end counts, so a five-digit house number is not mistaken for a ZIP.
export function zipFromAddress(address: string): string | null {
  const match = address.trim().match(/(?:^|[\s,])(\d{5})(?:-\d{4})?(?:[\s,]+(?:USA?|United States))?$/i);
  return match ? match[1] : null;
}

// Puts a ZIP on the end of the job's address, replacing any ZIP already there, so a street
// address typed in Job Files is kept.
export function addressWithZip(address: string, zip: string) {
  const old = zipFromAddress(address);
  const rest = (old ? address.slice(0, address.lastIndexOf(old)) : address).trim().replace(/,$/, "");
  return rest ? `${rest} ${zip}` : zip;
}

// A typical US price moved up or down by the area's percentage, to the nearest $10.
export function adjustUsd(usd: number, percent: number) {
  return Math.round((usd * (1 + percent / 100)) / 10) * 10;
}

export function describePercent(percent: number) {
  if (percent === 0) return "about the same as the US average";
  return `${Math.abs(percent)}% ${percent > 0 ? "higher" : "lower"} than the US average`;
}
