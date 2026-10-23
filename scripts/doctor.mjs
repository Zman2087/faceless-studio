#!/usr/bin/env node
// Checks that everything the kit needs is in place.  node scripts/doctor.mjs [--quiet]
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const quiet = process.argv.includes("--quiet");
let bad = 0;
const row = (okay, label, fix) => {
  if (!okay) bad++;
  if (!quiet || !okay) console.log(`${okay ? "✓" : "✗"} ${label}${!okay && fix ? `\n    fix: ${fix}` : ""}`);
};
const has = (cmd) => { try { execSync(`${cmd}`, { stdio: "ignore" }); return true; } catch { return false; } };

row(Number(process.versions.node.split(".")[0]) >= 20, `Node ${process.versions.node} (need 20+)`, "install Node 20+ from nodejs.org");
row(has("ffmpeg -version"), "ffmpeg", "brew install ffmpeg  /  sudo apt-get install ffmpeg");
row(has("git --version"), "git", "install git");
row(fs.existsSync(path.join(ROOT, "remotion/node_modules/remotion")), "Remotion engine installed", "cd remotion && npm ci");
const skills = ["charsheet-soul", "ugc-influencer-video", "content-engine", "digital-product", "new-influencer", "make-post"];
for (const s of skills) row(fs.existsSync(path.join(ROOT, ".claude/skills", s, "SKILL.md")), `skill ${s}`, "git checkout .claude/skills");
const vendor = ["remotion-best-practices", "remotion-captions", "animated-video", "video-edit"];
row(vendor.every((s) => fs.existsSync(path.join(ROOT, ".claude/skills", s, "SKILL.md"))), "third-party skills (Remotion, cstack)", "./setup.sh --no-test --no-onboard");
let mcp = {};
try { mcp = JSON.parse(fs.readFileSync(path.join(ROOT, ".mcp.json"), "utf8")).mcpServers || {}; } catch {}
row(!!mcp.higgsfield, ".mcp.json has higgsfield", "restore .mcp.json from git");
row(has("claude --version"), "Claude Code CLI (optional if you use the desktop app)", "npm install -g @anthropic-ai/claude-code");
const inf = fs.existsSync(path.join(ROOT, "influencers")) ? fs.readdirSync(path.join(ROOT, "influencers")).filter((d) => !d.startsWith("_") && fs.existsSync(path.join(ROOT, "influencers", d, "settings.json"))) : [];
if (!quiet) console.log(inf.length ? `• influencers: ${inf.join(", ")}` : "• no influencers yet — run /new-influencer in Claude");
for (const d of inf) {
  const s = JSON.parse(fs.readFileSync(path.join(ROOT, "influencers", d, "settings.json"), "utf8"));
  if (!quiet) {
    console.log(`  ${d}: sheet ${s.character?.sheet?.job_id || s.character?.sheet?.media_url ? "✓" : "–"} · voice ${s.voice?.voice_id ? "✓" : "–"} · tracker ${s.tracker_url ? "✓" : "–"} · agents ${fs.existsSync(path.join(ROOT, "influencers", d, "agents/schedule.json")) ? "✓" : "–"}`);
  }
}
if (bad) { console.log(`\n${bad} thing(s) to fix.`); process.exit(1); } else if (!quiet) console.log("\nAll good.");
