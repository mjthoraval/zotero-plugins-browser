#!/usr/bin/env node
// How many listed plugins (the scraper's and the Atlas-only ones) have no entry
// yet in a data file, e.g. `node scripts/count-missing.mjs first_release.json`.
// Prints the count and, in a GitHub Action, sets the step output `missing`.
// The chained runs of first-releases.yml and issue-counts.yml (after the Atlas
// job) use it to run only when a newly listed plugin is waiting for its values.

import { appendFileSync, readFileSync } from "node:fs";
import { loadPlugins } from "./plugin-list.mjs";

const file = process.argv[2];
let data = {};
try { data = JSON.parse(readFileSync(new URL(`../${file}`, import.meta.url), "utf8")); } catch {}

const repos = [...new Set((await loadPlugins()).map(p => p.repo).filter(Boolean))];
const missing = repos.filter(repo => !data[repo]);
console.log(`${missing.length} of ${repos.length} repos missing from ${file}${missing.length ? `: ${missing.slice(0, 20).join(", ")}` : ""}`);
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `missing=${missing.length}\n`);
