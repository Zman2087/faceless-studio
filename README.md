# AI Influencer Kit

Run an AI influencer on TikTok, Instagram Reels and YouTube Shorts with Claude doing the work.
You design a character once; six scheduled agents then plan, write, fact-check, produce and caption
a video every day, and you post it from a studio page in about two minutes.

```
 you (once)            Claude agents (every day)                              you (2 min/day)
 ───────────           ─────────────────────────────────────────────────      ──────────────
 /new-influencer  ──►  Planner ─► Writer ─► Checker ─► Producer ─► QA      ──► Studio page:
 character sheet       weekly     scripts   scores     Higgsfield   captions    download, paste
 voice, tracker        trends     prompts   >7 passes  voice+clip   virality    captions, post
                       analysis   specs     facts      + Remotion   cover       enter views
                                                       overlays                  ▲
                       Strategist (monthly): what's working, when to sell ───────┘
```

## What you need

| | why | cost |
|---|---|---|
| [Claude](https://claude.ai) (Pro or Max) with **Claude Code** or the desktop app | runs everything, hosts the scheduled agents and the studio page | subscription |
| [Higgsfield](https://higgsfield.ai) | character sheets, voices, video clips, the render sandbox | credits (~60 per clip; you set a monthly cap) |
| [ElevenLabs](https://elevenlabs.io) *(optional)* | alternative voices | your plan |
| Node 20+, ffmpeg, git | local setup and test renders | free |

## Setup (5 minutes)

```bash
git clone https://github.com/Zman2087/AIInfluence.git
cd AIInfluence
./setup.sh
```

`setup.sh` checks your tools, installs the Remotion engine, downloads the third-party skills
([remotion-dev/skills](https://github.com/remotion-dev/skills) and [goodnight000/cstack](https://github.com/goodnight000/cstack)),
packages every skill as a zip for the Claude app, renders two test videos, and then **starts Claude
with `/new-influencer`**, which asks about your first character.

Connect Higgsfield when Claude asks:
- **Claude Code:** type `/mcp` and authenticate `higgsfield` (and `elevenlabs` if you want it) — they're already in `.mcp.json`.
- **Claude app:** Settings → Connectors → Add custom connector → `https://mcp.higgsfield.ai/mcp`.

> Using only the Claude app (no terminal)? Upload the zips in `dist/skills/` under Settings →
> Capabilities → Skills, attach this repo, and say "run /new-influencer".

## What `/new-influencer` does

1. Asks 7 questions in one go: niche, who the character is, how they sound, where we see them, format, whether scripts wait for your OK, budget.
2. Researches the niche (top creators, hooks working now) and picks three content pillars.
3. Designs the **face anchor** and **3-panel character sheet** (Higgsfield Soul), a **location**, and lets you pick a **voice** from samples. *(Tells you the credit cost first.)*
4. Publishes your **studio page** (a private Claude Artifact) and seeds it with the character.
5. Fills the six agent prompts and creates the **scheduled tasks**.
6. Pitches 8 ranked first-video ideas and queues your picks.

The first finished video lands after the next producer run (or say **"make the first video now"**).

## Interactive story series
Pick "interactive story" as the format and you get a choose-what-happens series instead of a host:
every part ends on an A/B/C choice viewers vote on in the comments, a **Showrunner** agent follows a
pre-written branching map (every path ends with the hero getting away or getting caught), and paid
**cameo passes** put buyers' handles inside scenes. See [docs/STORY-SERIES.md](docs/STORY-SERIES.md).

## Your daily routine
Open the studio page → **Ready to post** → download the video and cover → copy each app's caption →
post → turn on the app's **AI-generated** label → tap **Mark as posted**. Once a week, type the view
counts in; the planner uses them to choose what comes next. See [docs/DAILY.md](docs/DAILY.md).

## Inside the repo

| path | |
|---|---|
| `.claude/skills/` | `new-influencer`, `make-post`, `charsheet-soul`, `ugc-influencer-video`, `content-engine`, `digital-product` (+ Remotion & cstack skills after setup) |
| `agents/` | the six agent prompt templates and their schedule |
| `tracker/tracker.html` | the studio page |
| `influencers/_template/` | what a character is made of (`settings.json`, `character.md`) |
| `remotion/` | the video engine: JSON spec → MP4 ([SPEC.md](remotion/SPEC.md)) |
| `scripts/` | scaffolding, agent rendering, `doctor.mjs` health check |
| `docs/` | [interactive story series](docs/STORY-SERIES.md), [architecture](docs/ARCHITECTURE.md), [scheduling](docs/SCHEDULING.md), [daily routine](docs/DAILY.md), [costs & safety](docs/COSTS-AND-SAFETY.md) |

Health check any time: `node scripts/doctor.mjs`.

## Keep this repo public
The video producer clones this repo inside Higgsfield's cloud sandbox to use the Remotion engine, so
your fork needs to be public (it holds no keys; your characters are git-ignored by default).

## Credits
Remotion skills © Remotion; animated-video/video-edit skills © goodnight000/cstack (MIT). Both are
downloaded at setup, not redistributed. Remotion itself needs a
[company licence](https://www.remotion.dev/license) for businesses with more than 3 people.
