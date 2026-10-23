# Architecture

```mermaid
flowchart LR
  subgraph Once["Once — /new-influencer"]
    Q[7 questions] --> R[niche research] --> L[face anchor + character sheet + location<br/>Higgsfield Soul] --> V[voice pick<br/>Higgsfield or ElevenLabs]
    V --> T[(Studio tracker<br/>Artifact db)]
    T --> S[6 scheduled tasks]
  end
  subgraph Daily["Every day — scheduled agents (cloud)"]
    P[Planner · weekly<br/>analysis + trend scan] -->|posts: planned| W[Writer<br/>script, voice text,<br/>video prompts, Remotion spec]
    W -->|scripted| C[Checker<br/>score > 7, facts, safety]
    C -->|needs_rewrite| W
    C -->|approved / awaiting_owner| PR[Producer<br/>voice → clip → Remotion]
    PR -->|produced| QA[QA + captions<br/>virality score]
    QA -->|ready| T2[(Tracker)]
    ST[Strategist · monthly] --> T2
  end
  T2 -->|download kit| O[You post to TikTok · Reels · Shorts]
  O -->|views| T2
```

## Where things run
| step | runs in | tools |
|---|---|---|
| all agents | a fresh Claude cloud session per run | ArtifactData (tracker), WebSearch/WebFetch, Higgsfield MCP |
| trend scan, frame checks, Remotion render, captions timing | Higgsfield `sandbox_exec` (open internet, Node, ffmpeg, faster-whisper, Playwright Chromium) | `git clone` of this repo → `remotion/render.mjs` |
| character, voice, clips | Higgsfield generation tools | `generate_image`, `generate_video`, voices |
| test renders, studio previews | your machine | `./setup.sh`, `npm test` in `remotion/` |

## The tracker database
- `settings/channel` — the character and every rule (`influencers/<slug>/settings.json`)
- `posts/p-NNN` — one document per video, moving through the statuses below
- `requests/rq-*` — topics viewers asked for in comments
- `runs/<agent>` — the last 20 log lines per agent

Statuses: `planned → scripted → needs_rewrite ↺ → awaiting_owner? → approved → producing → produced → ready → posted` (+ `failed`, `shelved`).

## Why Remotion
AI video is great at a person; it's bad at text, numbers and exact timing. So Higgsfield makes the
character clip with no on-screen text, and Remotion draws the hook headline (fully visible from frame 0),
word-timed captions, stamps, charts and the CTA on top — deterministic, editable, and free.
Faceless characters (`format: "explainer"`) are made entirely in Remotion with a voice-over.
