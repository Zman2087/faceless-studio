# AI Influencer Kit — instructions for Claude

This repo runs AI influencer accounts end to end: a fictional character (Higgsfield character sheet +
voice), six scheduled agents that plan, write, check, produce and caption short videos every day, a
studio tracker (an Artifact) the owner posts from, and a Remotion engine that adds the hook headline,
captions and CTA to every clip for zero credits.

## First run
If `influencers/` contains no folder other than `_template/`, the person is new. Greet them in one
line and start the `new-influencer` skill (`/new-influencer`) — it interviews them about their first
character and builds everything. Don't wait to be asked; this is the reason they cloned the repo.
If setup hasn't been run (`remotion/node_modules` missing), run `./setup.sh --no-onboard` first.

## Map
| path | what |
|---|---|
| `.claude/skills/new-influencer` | onboarding: interview → look + voice → tracker → agents → first plan |
| `.claude/skills/make-post` | make one video now, by hand |
| `.claude/skills/charsheet-soul` | character sheets, face anchors (Higgsfield Soul) |
| `.claude/skills/ugc-influencer-video` | video prompts (Seedance via Higgsfield): talking, interview, text-over, continuation |
| `.claude/skills/content-engine` | ideas → scripts in the character's voice |
| `.claude/skills/digital-product` | a low-ticket product to sell, when the account is ready |
| `agents/templates/` | the six scheduled-agent prompts (`{{PLACEHOLDERS}}` filled by `scripts/render-agents.mjs`) |
| `agents/schedule.json` | when each agent runs |
| `tracker/tracker.html` | the studio page; publish as an Artifact with `{"db":{},"user":{}}` |
| `influencers/<slug>/settings.json` | the character + rules; seeded into the tracker as `settings/channel` |
| `remotion/` | the render engine — spec format in `remotion/SPEC.md`, CLI `node remotion/render.mjs` |
| `agents/templates/7-showrunner.md` | story series only: closes votes, follows the story map, places cameos |
| `tracker/story-map.html` | readable + playable story map page (`scripts/build-story-map.mjs`) |
| `scripts/` | `new-influencer.mjs`, `render-agents.mjs`, `story-map-check.mjs`, `build-story-map.mjs`, `doctor.mjs`, `package-skills.sh` |

## Pipeline (tracker statuses)
planned → scripted → (needs_rewrite ↺) → [awaiting_owner if approval_mode is "owner"] → approved →
producing → produced → ready → posted. Story series add a vote on each posted part (`vote.counts`, closed by the Showrunner) and a `cameos` collection. `shelved` and `failed` are side exits. The owner can pause all
agents from the tracker.

## Rules
- Characters are fictional. No real person's likeness, no real credentials, no financial/medical/legal advice, no brand logos, no fake reviews. AI-generated labels on, always.
- Announce credit costs before generating; respect `settings.budget`.
- Never commit API keys, emails or personal data. Job ids and voice ids are fine.
- Rendering: Remotion needs Chrome. Locally it downloads its own; in cloud sandboxes `render.mjs` finds the pre-installed Playwright Chromium (or set `REMOTION_BROWSER`). Always look at the `--preview` strip before delivering a video.
