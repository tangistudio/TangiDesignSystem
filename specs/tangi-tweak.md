# Tangi Tweak — Product Spec

Living specification · Last updated December 31, 2026 · Owners: Sepideh & Nima

> **Shared system:** All cross-product principles (simple/fast/magical, alive with motion and tactile sound, visual-first for humans + docs for agents, generous open source, hot reload, self-diagnostics, agent swarm roles) and all UI/copy/token/icon/tooltip rules live in **Tangi Design and Product System** (`@tangi/design` → `GUIDELINES.md` and `skills/tangi-product-meta/SKILL.md`). Never duplicate those rules here so this spec never drifts out of date.

---

## 1. North Star

**Tangi Tweak turns any live website into an executable creative canvas — kept privately and locally in your browser.**

- **Everyday people (including completely non-technical users):** Can install a helpful tweak someone shared (e.g. a clearer Costco order history or a simpler banking page) in one click with plain-English instructions — zero code, zero agent setup required.
- **Designers, PMs & product owners:** Skip stale mockups and fragile prototype shells. Design any redesign or new feature directly on top of the live product with your AI agent, test real interactions on live data and share executable prototypes with your team or customers.
- **Tinkerers & developers:** Full TypeScript **Code** view, hot reload, built-in diagnostics (logs, problems, network) and local helper stay cleanly tucked behind **`Code`** whenever deeper fine-tuning or troubleshooting is needed.

### Core Loop
1. **Discover & Try:** Experience mind-blowing real-world tweaks live on real websites with instant Before / After comparison.
2. **Make:** Circle anything on a live website, describe or speak what you want changed and watch Tangi Tweak sculpt the page with your local AI agent — without leaving the page.
3. **Share (Public & Private Teams):**
   - **Public community gallery:** Share tweaks with one link so anyone can preview Before / After and install in one click.
   - **Private team / enterprise sharing:** Support private distribution through internal tooling (such as private GitHub Enterprise repos and dogfood rings) so company teams (e.g. PMs and designers at Microsoft) can test live prototypes safely behind closed doors, with **zero forced telemetry** (opt-out by default, plus optional team-owned event tracking the tweak author's agent can wire up).

---

## 2. Tangi Tweak–Specific Product Rules

1. **Zero IDE chrome until you ask for `Code`.** Outside Code view, users manage **Tweaks** — never folders, `package.json`, `.gitignore`, file tabs, status bars or developer logs.
2. **Stay on the website end to end.** Making a tweak happens right on the live page — no desktop bridge app and no jarring tab switches. When the agent has a clarifying question or wants confirmation (*"Are you happy with this?"*), it should ask **right on the page** so the user never has to switch back to a terminal window.
3. **Zero-friction consumer install; smart maker setup.** Pure consumers install the extension and use tweaks with zero setup. Makers can optionally connect their agent from Home or automatically the first time they click **`Make a tweak`** (never behind a vague multi-step questionnaire).
4. **Visual-first UI, agent-readable depth.** Keep surfaces clean and visual (living previews, real before/afters, one crisp headline). Keep deep technical documentation in public docs, folded sections or info popovers so AI agents can read fast without adding mental load for humans.
5. **Instant hot reload & self-diagnostics.** Every tweak edit applies live without slow compile/click cycles, and built-in diagnostics (Problems, Log, Network) can be fed straight to a coding agent to troubleshoot or fix issues automatically.

---

## 3. Surface-by-Surface Specification

### 3.1 Toolbar Popup (`src/ui/popup/Popup.tsx`)
- **Empty state ("Alive Empty Popup"):**
  - Minimal header: Tangi Tweak icon, **`⚙`** (Settings) and **`+`** (Add a tweak) — no `</>` Editor icon when empty.
  - Clean `<WandPageArt />` with gentle bob (no blurred glow blob behind it), bold headline **`Make or find your first tweak`**, single-line subtitle **`Tap an idea to explore or reshape this page.`**, and one primary **`Make a tweak`** button.
  - **Rising interactive tweak bubbles:** 6 staggered translucent pills sharing a single `18s` cycle with `3s` phase spacing so they **never overlap** (`card`, `warm`, `soft` tones, no hover tooltips, pause + clay pop on hover, sparkle chime + opens Explore tweaks on click).
- **Populated library:**
  - Grouped (`Active in this tab`, `On for other sites`, `Turned off`, `Not set up yet`), stone **`Draft`** pill for starters, locked **`Amber + Red`** alert tones, **`Clear · 11px`** top-right toolbar badge with halo ring, and **`AsleepArt`** + **`Wake up`** recovery state.

### 3.2 Tweaks Manager (`editor.html`)
- **Left Sidebar = Tweaks (not Explorer):** Tangi Tweak header, **`Home`**, **`+ New tweak`** + quick **Import**, flat **`Your tweaks`** list (icon, human name, subtle `Draft` / warning badge, compact on/off toggle) and pinned **`Settings`** footer.
- **Progressive disclosure in `Code` view:** Switching to **`Code`** expands **only that active tweak** inline in the sidebar to reveal its files & folders, shows `@tangi/design` **Line Tabs** across the top and reveals the bottom dev panel (`Problems | Log | Network | Preview | Schedules`) + status bar (with **Keyboard shortcuts** + **Toggle panel**) **strictly aligned to the Code column**.
- **Persistence:** Closing the last tab returns to Home; `⌘R` preserves the active pane (`welcome`, `settings`, `file`).

### 3.3 Home / Welcome Demos (`src/ui/dialogs/Welcome.tsx`)
- **Curated 3×2 showcase (no search bar, no developer API jargon):** 6 verified real-world demos with pixel-locked `560 × 350` Retina Before → After WebPs, human names (**Bye-bye Cookie Banners**, **Side-by-Side Wikipedia**, **Nike Bag Scenarios**, **Prices With Local Tax**, **Amazon → Local Store**, **French Search Mode**), read-only preview on click, draggable borderless **Teaching Pill** on **`Try it`**, and **`Explore all tweaks ↗`** footer linking to the community gallery.

### 3.4 Make a Tweak — First-Time Agent Setup (`src/ui/makeSetup.tsx`, `MakeSetupPage.tsx`)
- **On-page frosted sheet (zero tab switching):** Softly blurs the live website behind a single flat, borderless frosted sheet right over the active tab (no ticking timer yet). `Esc` or clicking outside dismisses cleanly.
- One headline (**`Bring your ideas to any website`**), living miniature browser animation personalized to the user's **actual current domain**, Resend-style copyable agent prompt right on the sheet, native one-click **`Allow connection`** inside the extension frame, `2.5s` live auto-polling → chimes and flips to **`Agent connected ✓`** + Agent & GitHub account pickers + **`Start tweaking <site> →`**, plus quiet **`Prefer to code it yourself? Open in Editor >`** link below.

### 3.5 Make a Tweak — Live Sculpting Canvas (`src/overlay/pinOverlay.ts`)
- **Entry:** Studio Canvas ink-trace drawing around all 4 viewport edges + 4 snapping corner brackets + spring-up bottom toolbar + synthesized warm chime, settling into a subtle breathing edge frame. Wait **15 seconds** of inactivity before gently showing a loose hand-drawn demo circle.
- **Pins & Prompt Card:** Viewport-clamped **`✦ 1`** tangerine spark-pins (moving inside the open card header with a playful `-6deg` tilt beside the truncated element title); voice-aware placeholder + inline Mic button; `@tangi/design` `<kbd>` keycap chips on **`Save ⌥ ↵`** and **`Send ⌘ ↵`**; **`Delete`**.
- **Working animations & Done/Undo:** Intent-aware **articulated 2-blade Tangi Scissors** + crisp snip sound + ghost fade for removals, **shimmer brush sweep** for restyling and **tangerine aurora pulse** for general edits; unified breathing **`✦`** sparkle on both element pill and bottom bar with **`Stop`**; green **`✓`** Done cards offer **`Undo`** and **`Send again`**; bottom bar switches from **`Send`** to **`✓ N tweaks sent · Done`** once all pins are sent.

### 3.6 Local AI Agent Bridge (`helper/src/agent.rs`, `src/background/agentBridge.ts`)
- CLI-first architecture over Chrome Native Messaging: `agentDetect` (discovers `copilot`, `claude`, `opencode`, `codex` + all logged-in `gh auth status` accounts), `agentRun` (spawns chosen CLI in background with per-run `COPILOT_GITHUB_TOKEN` isolation for multi-account GitHub Copilot — zero tokens stored in Chrome) and `agentCancel` (cleanly kills the child process on **`Stop`**).

---

## 4. Research Snapshot (Dec 2026)

### Similar Products & Where Tangi Tweak Stands Out
- **Tweeks (YC W25, `tweeks.io`):** Natural-language userscript generator ("deshittify the web"), hosted cloud LLM with token caps.
- **Mirage (`trymirage.app`):** Plain-English site reshaping + gallery + Tampermonkey/Violentmonkey import.
- **iPrototype (`iprototype.ai`):** Element selection + AI prototyping on live websites aimed at PMs, designers and agencies.
- **Pagefork (`github.com/anh-chu/pagefork`, MIT):** Local MCP bridge for Claude Code/Cursor/Codex with component redesigns & shareable change sets.
- **Redraft (`github.com/0xCodez/redraft`, MIT):** Native Messaging bridge to Claude Code (CSS restyling only, doesn't persist across reloads).
- **Agentmonkey (`agentmonkey.io`) & Site Boosts (`github.com/gillasg/site-boosts`, MIT):** Persistent AI userscripts via MCP or BYO API key.
- **Tangi Tweak's edge:** Combines (1) a **full network + API + React overlay + full-site replacement (`tweak.site`) engine** (not just CSS/DOM patches), (2) **true hot reload & agent-readable self-diagnostics**, (3) **bring-your-own local CLI agent** (including multi-account GitHub Copilot, Claude Code, OpenCode and Codex with zero cloud token lock-in), (4) **private enterprise/team sharing + opt-out telemetry**, and (5) **Tangi's unmistakable alive motion & sound craft**.

### Open-Source License Recommendation
- **MIT (recommended default for Tangi Tweak):** Shortest, friendliest "no strings attached" license — maximizes adoption, lets both individuals and companies (like Microsoft teams) adopt without legal friction and matches our generous builder ethos.
- **Apache 2.0 (strong alternative):** Equally permissive as MIT, plus an explicit contributor patent grant & retaliation clause — worth considering if we expect heavy corporate contributions or enterprise adoption.
- **GPLv3 (not recommended here):** Forces anyone who builds on our code to open-source their own work; makes companies hesitant to adopt it internally.

---

## 5. Status & Roadmap

| Area | Status | Notes |
| --- | --- | --- |
| Tangi Design and Product System + `tangi-product-meta` skill | **Built** | Renamed & added Product & Skills showcase page |
| Alive Empty Popup + North Star Tweaks Sidebar + Code-only panel/Line Tabs | **Built** | Verified in Chromium & unit tests |
| Curated 6 Real-World Welcome Demos + Teaching Pill | **Built** | Verified live on real sites |
| On-page Frosted Make a Tweak Setup Sheet + Live Sculpting Canvas | **Built** | Verified frosted over live websites |
| Local CLI Agent Bridge (`agentDetect` / `agentRun` / `agentCancel` + multi-account Copilot) | **Built** | Ready for live end-to-end test on `x.com` |
| **In-page Agent Clarifying Questions & Satisfaction Check** | **Next** | Agent asks follow-ups directly on the live webpage |
| **Clean up Simple view** (drop `Files in this tweak`, inline `tweak.params`, `Open <site> ↗`) | **Next** | Removes last developer leftovers from Simple view |
| **Flagship Twitter/X "For You" Gate + Timer tweak** | **Next** | Dogfood Make a tweak live on `x.com` |
| **Private Team / GitHub Enterprise Sharing & Opt-out Telemetry** | **Next** | Unlocks internal PM/designer prototyping at companies |
| **Ultra-simple Install Guide** (plain English for non-technical consumers) | **Next** | Landing page & shared tweak links |
| **Fast, Lightweight Visual Screenshot Regression Runner** | **Next** | Research & adopt minimal-resource visual diffing |
| **Engine / test follow-ups (Nima)** | **Flagged** | `folderSync.ts` offline-delete tombstones; 3 e2e tests assuming bottom panel open; 5 legacy modal Settings tests in `test/dialogs.test.tsx` |
