// Builds src/lib/area-costs.json: which metro area and state each ZIP is in, and how much
// construction trades earn there. Re-run once a year when BLS publishes new May figures.
//
//   node scripts/build-area-costs.mjs <input folder>
//
// The input folder needs two Census Bureau files:
//   tab20_zcta520_county20_natl.txt  (ZIP area to county)
//     https://www2.census.gov/geo/docs/maps-data/data/rel2020/zcta520/tab20_zcta520_county20_natl.txt
//   xl/  (unzipped list1_2023.xlsx, county to metro area)
//     https://www2.census.gov/programs-surveys/metro-micro/geographies/reference-files/2023/delineation-files/list1_2023.xlsx
// Wages come from the BLS public API (no key: 25 series per request, 25 requests a day).
// Replies are cached in the input folder so a re-run does not use up the limit.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const input = process.argv[2];
if (!input) throw new Error("Usage: node scripts/build-area-costs.mjs <input folder>");

const read = (name) => readFileSync(join(input, name), "utf8").replace(/^﻿/, "");
const decode = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

// --- county -> metro area, and state names (from the delineation spreadsheet)
const strings = [...read("xl/xl/sharedStrings.xml").matchAll(/<si>(.*?)<\/si>/gs)].map((m) =>
  decode([...m[1].matchAll(/<t[^>]*>(.*?)<\/t>/gs)].map((t) => t[1]).join(""))
);
const countyMetro = new Map(); // 5-digit county code -> CBSA code
const metroNames = new Map();
const stateNames = new Map([["72", "Puerto Rico"]]);
for (const [, row] of read("xl/xl/worksheets/sheet1.xml").matchAll(/<row [^>]*>(.*?)<\/row>/gs)) {
  const cell = {};
  for (const [, column, attributes, body] of row.matchAll(/<c r="([A-Z]+)\d+"([^>]*?)(?:\/>|>(.*?)<\/c>)/gs)) {
    const value = body?.match(/<v>(.*?)<\/v>/s)?.[1];
    if (value !== undefined) cell[column] = attributes.includes('t="s"') ? strings[Number(value)] : decode(value);
  }
  // A = CBSA code, D = title, E = metro or micro, I = state name, J = state code, K = county code
  if (!/^\d{5}$/.test(cell.A ?? "")) continue;
  const state = cell.J.padStart(2, "0");
  stateNames.set(state, cell.I);
  if (cell.E !== "Metropolitan Statistical Area") continue; // BLS publishes metro areas only
  countyMetro.set(state + cell.K.padStart(3, "0"), cell.A);
  metroNames.set(cell.A, cell.D);
}

// --- ZIP -> the county holding most of its land
const [header, ...lines] = read("tab20_zcta520_county20_natl.txt").trim().split(/\r?\n/);
const columns = header.split("|");
const at = (name) => columns.indexOf(name);
const biggest = new Map();
for (const line of lines) {
  const parts = line.split("|");
  const zip = parts[at("GEOID_ZCTA5_20")];
  if (!zip) continue;
  const land = Number(parts[at("AREALAND_PART")]);
  if (!biggest.has(zip) || land > biggest.get(zip).land) biggest.set(zip, { county: parts[at("GEOID_COUNTY_20")], land });
}

// --- wages: construction and extraction occupations (47-0000), annual mean
const OCCUPATION = "470000";
const ANNUAL_MEAN = "04";
const series = (type, area) => `OEU${type}${area}000000${OCCUPATION}${ANNUAL_MEAN}`;
const wanted = [
  series("N", "0000000"),
  ...[...stateNames.keys()].sort().map((s) => series("S", `${s}00000`)),
  ...[...metroNames.keys()].sort().map((m) => series("M", `00${m}`)),
];

const cachePath = join(input, "bls-cache.json");
const cache = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, "utf8")) : {};
const missing = wanted.filter((id) => !(id in cache));
for (let i = 0; i < missing.length; i += 25) {
  const batch = missing.slice(i, i + 25);
  const res = await fetch("https://api.bls.gov/publicAPI/v1/timeseries/data/", {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": "homi-class-project/1.0" },
    body: JSON.stringify({ seriesid: batch }),
  });
  const reply = await res.json();
  if (reply.status !== "REQUEST_SUCCEEDED") throw new Error(`BLS: ${reply.status} ${reply.message?.join(" ")}`);
  for (const result of reply.Results.series) {
    const latest = result.data[0];
    const wage = Number(latest?.value);
    cache[result.seriesID] = wage > 0 ? { wage, year: latest.year } : null; // null: not published
  }
  writeFileSync(cachePath, JSON.stringify(cache));
}

const national = cache[wanted[0]];
if (!national) throw new Error("No national wage returned.");
const area = (name, id) => (cache[id]?.year === national.year ? { name, wage: cache[id].wage } : null);

const metros = {};
for (const [code, name] of metroNames) {
  const found = area(`${name} metro area`, series("M", `00${code}`));
  if (found) metros[code] = found;
}
const states = {};
for (const [code, name] of stateNames) {
  const found = area(name, series("S", `${code}00000`));
  if (found) states[code] = found;
}

// zips: "12345": [state code, metro code or ""]
const zips = {};
for (const [zip, { county }] of [...biggest].sort(([a], [b]) => a.localeCompare(b))) {
  const state = county.slice(0, 2);
  const metro = countyMetro.get(county) ?? "";
  if (states[state] || metros[metro]) zips[zip] = [state, metros[metro] ? metro : ""];
}

const output = {
  notes:
    "Annual mean wage of construction and extraction occupations (SOC 47-0000). Source: US Bureau of Labor Statistics, Occupational Employment and Wage Statistics. ZIP areas and metro areas: US Census Bureau. Built by scripts/build-area-costs.mjs.",
  period: `May ${national.year}`,
  nationalWage: national.wage,
  states,
  metros,
  zips,
};
writeFileSync(new URL("../src/lib/area-costs.json", import.meta.url), JSON.stringify(output));
console.log(
  `period ${output.period}, national $${national.wage}, states ${Object.keys(states).length}/${stateNames.size}, ` +
    `metros ${Object.keys(metros).length}/${metroNames.size}, ZIPs ${Object.keys(zips).length}/${biggest.size}`
);
