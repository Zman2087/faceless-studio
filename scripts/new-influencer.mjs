#!/usr/bin/env node
// Scaffold a new AI influencer: influencers/<slug>/{settings.json, character.md}.
//
//   node scripts/new-influencer.mjs                 # asks the questions in the terminal
//   node scripts/new-influencer.mjs --answers a.json  # non-interactive (Claude uses this in /new-influencer)
//
// The best experience is inside Claude (`claude` then `/new-influencer`): it researches the niche,
// designs the character sheet and voice in Higgsfield, publishes the tracker and schedules the agents.
// This script is the offline fallback, and the file layout Claude writes into.
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TPL = path.join(ROOT, "influencers", "_template");

const QUESTIONS = [
  ["NAME", "Character's name", "Margot Feeney"],
  ["HANDLE", "Handle you want on the apps", "@margotatwork"],
  ["NICHE", "Niche — what do they post about?", "deadpan office comedy"],
  ["AGE", "Age", "34"],
  ["CHARACTER_SUMMARY", "Who are they, in one line (look, vibe)?", "an unbothered middle manager who narrates corporate absurdity"],
  ["BACKSTORY", "Backstory (fictional, one or two lines)", "Twelve years at a logistics firm; has survived nine restructures"],
  ["AUDIENCE", "Who is it for?", "office workers 22-40 who live in meetings"],
  ["WRITING_VOICE", "How do they talk?", "flat, short sentences, never raises her voice, one devastating line per video"],
  ["VOICE_DELIVERY", "What should the voice sound like?", "low, dry, unhurried; Australian accent"],
  ["IDENTITY_ANCHORS", "Look anchors (face, hair, eyes, signature item) — leave blank to design with Claude", ""],
  ["MAIN_LOCATION", "Where do we usually see them?", "a beige open-plan office desk by a window"],
  ["OUTFIT_1", "Signature outfit", "navy blazer over a grey tee, lanyard"],
  ["PILLAR_1", "Content pillar 1", "Meeting survival"],
  ["PILLAR_2", "Content pillar 2", "Corporate translations"],
  ["PILLAR_3", "Content pillar 3", "Storytime from the office"],
  ["ACCENT", "Brand accent colour (hex)", "#F2B544"],
  ["TIMEZONE", "Your timezone (IANA)", Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"],
];

const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "influencer";

async function ask() {
  // Line queue instead of rl.question so piped answers (printf … | node new-influencer.mjs) work too.
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: !!process.stdin.isTTY });
  const lines = [], waiting = [];
  let closed = false;
  rl.on("line", (l) => (waiting.length ? waiting.shift()(l) : lines.push(l)));
  rl.on("close", () => { closed = true; while (waiting.length) waiting.shift()(""); });
  const next = () => (lines.length ? Promise.resolve(lines.shift()) : closed ? Promise.resolve("") : new Promise((r) => waiting.push(r)));
  console.log("\nLet's make your first AI influencer. Press Enter to accept the example in [brackets].\n");
  const a = {};
  for (const [k, q, ex] of QUESTIONS) {
    process.stdout.write(`${q}${ex ? ` [${ex}]` : ""}: `);
    const v = (await next()).trim();
    if (!process.stdin.isTTY) process.stdout.write((v || ex) + "\n");
    a[k] = v || ex;
  }
  rl.close();
  return a;
}

const ai = process.argv.indexOf("--answers");
const answers = ai > 0 ? JSON.parse(fs.readFileSync(process.argv[ai + 1], "utf8")) : await ask();
for (const [k, , ex] of QUESTIONS) if (answers[k] == null) answers[k] = ex;
answers.HANDLE = answers.HANDLE.startsWith("@") ? answers.HANDLE : "@" + answers.HANDLE;
answers.SHORT ??= answers.NAME.split(/\s+/).map((w) => w[0]).join("").toUpperCase().slice(0, 3);
answers.TAGLINE ??= `${answers.NICHE}`;
answers.BRAND_TAG ??= "#" + answers.HANDLE.replace(/^@/, "").replace(/[^a-z0-9]/gi, "").toLowerCase();
answers.REPO_URL ??= process.env.REPO_URL || "";
answers.IDENTITY_ANCHORS ||= "(to be designed with the charsheet-soul skill)";
for (const n of [1, 2, 3]) answers[`PILLAR_${n}_KEY`] ??= slugify(answers[`PILLAR_${n}`] || `pillar-${n}`);

const slug = answers.SLUG || slugify(answers.NAME);
const dir = path.join(ROOT, "influencers", slug);
if (fs.existsSync(path.join(dir, "settings.json")) && !process.argv.includes("--force")) {
  console.error(`influencers/${slug} already exists (use --force to overwrite)`);
  process.exit(1);
}
fs.mkdirSync(path.join(dir, "agents"), { recursive: true });

const fill = (text, json) =>
  text.replace(/\{\{([A-Z0-9_]+)(?::[^}]*)?\}\}/g, (m, k) => {
    if (answers[k] == null) return m;
    return json ? JSON.stringify(String(answers[k])).slice(1, -1) : String(answers[k]);
  });

const settings = fill(fs.readFileSync(path.join(TPL, "settings.json"), "utf8"), true);
JSON.parse(settings); // must still be valid JSON
fs.writeFileSync(path.join(dir, "settings.json"), settings);
fs.writeFileSync(path.join(dir, "character.md"), fill(fs.readFileSync(path.join(TPL, "character.md"), "utf8"), false));
fs.writeFileSync(path.join(dir, "answers.json"), JSON.stringify(answers, null, 2));

console.log(`\nCreated influencers/${slug}/ (settings.json, character.md)`);
console.log(`Next: open Claude in this folder and run /new-influencer ${slug}`);
console.log(`      — it designs the character sheet + voice, publishes the tracker and schedules the agents.`);
