// Server only: area-costs.json is too large to send to the browser.
import areaCosts from "@/lib/area-costs.json";
import type { AreaPricing } from "@/lib/area-pricing";

type Area = { name: string; wage: number };

const zips = areaCosts.zips as unknown as Record<string, [state: string, metro: string]>;
const states = areaCosts.states as Record<string, Area>;
const metros = areaCosts.metros as Record<string, Area>;

export function lookupArea(zip: string): AreaPricing | null {
  if (!Object.hasOwn(zips, zip)) return null;
  const [stateCode, metroCode] = zips[zip];
  const metro = metros[metroCode];
  const area = metro ?? states[stateCode];
  if (!area) return null;
  return {
    zip,
    areaName: metro ? area.name : `state of ${area.name}`,
    level: metro ? "metro" : "state",
    percent: Math.round((area.wage / areaCosts.nationalWage - 1) * 100),
    period: areaCosts.period,
  };
}
