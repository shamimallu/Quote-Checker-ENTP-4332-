// Is a quote line High, Fair or Low for the area? Plain code, no AI. A line is only rated
// when it clearly matches one of the typical price ranges; a wrong match is worse than none.
import { adjustUsd } from "./area-pricing.ts";
import costReference from "./cost-reference.json" with { type: "json" };

export type PriceRating = {
  verdict: "high" | "fair" | "low";
  lowUsd: number; // the typical range, adjusted for the area and multiplied by the quantity
  highUsd: number;
  comparedWith: string;
};

type Rule = {
  reference: string; // a description in cost-reference.json
  needs: RegExp[]; // every one must match
  not?: RegExp; // none of this may match
  each?: string; // priced per unit: the noun to count
};

const NEW_WORK = /\b(replace\w*|install\w*|new)\b/;
// Lines about a part, a visit or a fee, not the whole job.
const NOT_THE_JOB = /\b(repair|flush|inspect\w*|service|tune|permits?|labor|dispos\w*|haul\w*|filter|accessor\w*)\b/;

// First match wins, so the more specific rules come first.
const RULES: Rule[] = [
  {
    reference: "Water heater replacement (tankless)",
    needs: [/tankless/, /water heater/, NEW_WORK],
    not: /\b(valve|vent|line|pipe)\b/,
  },
  {
    reference: "Water heater replacement (standard tank)",
    needs: [/water heater/, NEW_WORK],
    not: /tankless|\b(expansion|pan|valve|vent|line|pipe|connector|thermostat|element|anode|stand|strap)s?\b/,
  },
  { reference: "HVAC system replacement", needs: [/\bhvac\b|heating and cooling/, /\bsystem\b/, NEW_WORK], not: /duct|thermostat/ },
  { reference: "Furnace replacement", needs: [/\bfurnace\b/, NEW_WORK], not: /duct|thermostat|motor|board|ignit|vent/ },
  {
    reference: "Central air conditioner replacement",
    needs: [/central (air|a\/?c\b)|air conditioner/, NEW_WORK],
    not: /duct|thermostat|coil|capacitor|motor|fan|board|pad|window unit|line set/,
  },
  { reference: "Roof repair (patch/leak)", needs: [/\broof/, /\b(repair|patch|leak)\w*/], not: /replace|vent|deck/ },
  {
    reference: "Roof replacement (asphalt shingle, average home)",
    needs: [/\bre-?roof|\b(roof|shingle roof|asphalt shingle)/, /replace|\bre-?roof|new roof|install new (asphalt )?shingle/],
    not: /repair|vent|flashing|boot|deck|metal|tile|slate|gutter/,
  },
  { reference: "Gutter replacement (whole house)", needs: [/\bgutters?\b/, NEW_WORK], not: /guard|clean|repair|section|feet|\bft\b/ },
  { reference: "Electrical panel upgrade", needs: [/(electrical|breaker|service) panel|panel upgrade/, /upgrade|replace|install|new/], not: /cover|label|inspect/ },
  { reference: "Whole-house rewiring", needs: [/rewir/, /whole|entire|house|home/] },
  { reference: "Sewer line replacement", needs: [/\bsewer\b/, /replace\w*/] },
  { reference: "Plumbing pipe repair (single)", needs: [/\bpipe\b/, /\b(repair|fix|patch)\w*/], not: /sewer|pipes/ },
  { reference: "Toilet replacement", needs: [/\btoilets?\b/, NEW_WORK], not: /flange|valve|seal|ring|seat|supply/, each: "toilets?" },
  {
    reference: "Window replacement (per window)",
    needs: [/\bwindows?\b/, NEW_WORK],
    not: /trim|screen|glass|sill|well|seal|unit a/,
    each: "windows?",
  },
  { reference: "Exterior door replacement", needs: [/\b(exterior|front|entry|back) door\b/, NEW_WORK], not: /lock|hardware|garage|frame|trim|screen|storm/ },
  {
    reference: "Outlet or switch replacement (each)",
    needs: [/\b(outlets?|switch(es)?|receptacles?)\b/, NEW_WORK],
    not: /transfer|disconnect|panel|dedicated|240/,
    each: "outlets?|switch(?:es)?|receptacles?",
  },
  { reference: "Drywall repair (per room/patch)", needs: [/drywall/, /\b(repair|patch)\w*/], not: /ceilings and walls throughout/, each: "rooms?|patch(?:es)?" },
  { reference: "Exterior painting (whole house)", needs: [/paint/, /exterior/, /house|home|whole|siding|exterior paint/], not: /trim|door|deck|fence|interior/ },
  { reference: "Interior painting (per room)", needs: [/paint/, /\b(bed|living |dining )?rooms?\b/], not: /exterior|trim only|cabinet/, each: "(?:bed)?rooms?" },
  { reference: "Deck repair", needs: [/\bdeck\b/, /\brepair\w*/], not: /roof/ },
];

const NUMBER_WORDS: Record<string, number> = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
};

// How many units a per-unit line covers, or null when it is plural but does not say.
function quantity(text: string, noun: string): number | null {
  const count = `(\\d{1,3}|${Object.keys(NUMBER_WORDS).join("|")})`;
  const patterns = [
    // "6 windows", "two new windows"
    new RegExp(`\\b${count}\\s+(?:(?:new|vinyl|electrical|gfci|double-pane|interior)\\s+)*(?:${noun})\\b`),
    // "windows (6)", "qty 6", "x6"
    /\((\d{1,3})\)|\bqty:?\s*(\d{1,3})\b|\bx\s?(\d{1,3})\b/,
  ];
  for (const pattern of patterns) {
    const found = text.match(pattern)?.slice(1).find(Boolean);
    if (found) return NUMBER_WORDS[found] ?? Number(found);
  }
  const plural = new RegExp(`\\b(?:${noun})\\b`, "g");
  return [...text.matchAll(plural)].some(([word]) => word.endsWith("s")) ? null : 1;
}

export function ratePrice(description: string, price: number, areaPercent: number): PriceRating | null {
  if (!(price > 0)) return null;
  const text = description.toLowerCase();
  const rule = RULES.find((r) => r.needs.every((n) => n.test(text)) && !r.not?.test(text));
  if (!rule) return null;
  // A rule that asks for repair work is allowed to see the word "repair".
  const isRepair = rule.reference.toLowerCase().includes("repair");
  if (!isRepair && NOT_THE_JOB.test(text)) return null;

  const item = costReference.items.find((i) => i.description === rule.reference);
  const units = rule.each ? quantity(text, rule.each) : 1;
  if (!item || !units) return null;

  const lowUsd = adjustUsd(item.lowUsd, areaPercent) * units;
  const highUsd = adjustUsd(item.highUsd, areaPercent) * units;
  return {
    verdict: price > highUsd ? "high" : price < lowUsd ? "low" : "fair",
    lowUsd,
    highUsd,
    comparedWith: item.description,
  };
}
