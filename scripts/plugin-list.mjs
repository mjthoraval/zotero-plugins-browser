// The plugins every scheduled job covers: syt2/zotero-addons-scraper's list (fetched live), plus
// the plugins only the Zotero Plugins Atlas lists (atlas_only.json, written by fetch-atlas.mjs in
// the same shape), plus the ones added by hand while neither lists them (own_list.json). A job that
// runs before the first atlas_only.json simply covers the scraper's.

import { readFileSync } from "node:fs";

export const SCRAPER = "https://raw.githubusercontent.com/syt2/zotero-addons-scraper/publish/addon_infos.json";

export async function loadPlugins() {
  const addons = await (await fetch(SCRAPER)).json();
  const all = [...addons];
  for (const file of ["../atlas_only.json", "../own_list.json"]) {
    let more = [];
    try { more = JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8")); } catch {}
    const have = new Set(all.map(p => (p.repo || "").toLowerCase()));
    if (Array.isArray(more)) all.push(...more.filter(p => p.repo && !have.has(p.repo.toLowerCase())));
  }
  return all;
}
