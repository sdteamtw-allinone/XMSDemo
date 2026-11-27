import { readFile } from "node:fs/promises";

const html = await readFile(new URL("./index.html", import.meta.url), "utf8");
const css = await readFile(new URL("./styles.css", import.meta.url), "utf8");

const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
if (duplicateIds.length) throw new Error(`Duplicate IDs: ${[...new Set(duplicateIds)].join(", ")}`);

const pages = new Set([...html.matchAll(/data-page="([^"]+)"/g)].map(match => match[1]));
const routes = new Set([...html.matchAll(/data-route="([^"]+)"/g)].map(match => match[1]));
const missingPages = [...routes].filter(route => !pages.has(route));
if (missingPages.length) throw new Error(`Routes without pages: ${missingPages.join(", ")}`);

const braceBalance = [...css].reduce((balance, character) => balance + (character === "{" ? 1 : character === "}" ? -1 : 0), 0);
if (braceBalance !== 0) throw new Error(`CSS brace balance is ${braceBalance}`);

console.log(`Prototype checks passed: ${pages.size} pages, ${ids.length} unique IDs, ${routes.size} routes.`);
