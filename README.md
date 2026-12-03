# Skill Mastery Scheduler

[![check](https://github.com/mprathirao-stack/skill-mastery-scheduler/actions/workflows/check.yml/badge.svg)](https://github.com/mprathirao-stack/skill-mastery-scheduler/actions/workflows/check.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-green)

Type a skill, and the app searches the web for current certifications and courses, estimates the
hours each takes, and turns them into a day-by-day study plan that fits the time you have. Built
for anyone planning to learn a skill around a full-time job, and for the managers and enablement
teams who plan that learning with them.

![The app after a live search for "SQL": 12 certifications and courses found, each with an hour estimate, scheduled at 1.5 hours a day into 190 study days](docs/img/plan.png)

**Try it:** run it locally in 60 seconds with the commands [below](#run-it-in-60-seconds). The
quick start uses one real search saved in the repo, so no search engine or API key is needed.

## Why I built this

Picking up a new skill for work usually starts with twenty browser tabs: which certification
matters this year, which course is worth the time, and how long all of it will really take. The
answer to "when will I be done?" is a guess, and it changes every time you add a course or lose
an evening.

That is a planning problem, the same one a program manager solves every week: a backlog of work
with estimates, a fixed amount of capacity, and a finish date that has to move honestly when the
scope changes. This app applies that to learning:

1. **Discover** current certifications and courses for any skill, from a self-hosted search engine.
2. **Estimate** each one's hours, from the listing's own text when it says, otherwise a default.
3. **Plan** them into days around the hours per day you can commit, with or without weekends.
4. **Re-plan instantly** when you reorder, drop an item or correct an estimate.

It speaks to **technical program and product roles** where the work is planning against
capacity and integrating external data: estimation, scope trade-offs, schedule forecasting, and
building on open-source infrastructure instead of paid APIs.

## What I decided

| Decision | Why | Trade-off |
|---|---|---|
| **Self-hosted open-source search** (SearXNG) instead of a paid search API | No API key, account, card or per-query cost; anyone can run it. | One more thing to install, and results vary with what the upstream engines return that day. |
| **Simple, visible rules for type and hours**, not an AI model | Every estimate can be explained ("it said 30 hours", or "a course defaults to 15"), and the user can see what to correct. | Crude: "Best SQL certifications" articles are labelled certifications, and a week of study is assumed to be 10 hours. |
| **Every estimate is editable, and the plan recomputes on each change** | The person knows their pace better than any rule. Estimates are a starting point, not an answer. | Edits aren't saved; refreshing the page starts over. |
| **The user's order is the plan's order** | Priority is a human decision. The scheduler fills each day in that order and splits an item across days when it doesn't fit. | No optimisation: a day can mix the end of one course with the start of the next. |
| **A sample mode with one real, recorded search** | A reviewer can try the app in a minute without installing a search engine. | It shows the same Kubernetes results whatever you type; a notice says so. |

Each decision is written up in [`docs/decisions.md`](docs/decisions.md).

## Results

- **Works for any skill:** each search runs two queries (certifications for the current year, and
  courses and roadmaps), merges up to 12 results, removes duplicates, and sorts certifications
  first.
- **On one live search for "SQL"** (2026-12-02): 12 resources found, estimated at 285 hours in
  total, which at 1.5 hours a day is 190 study days. On a second run, unchecking the
  "best certifications" articles and roundups and turning weekends off left 120 hours over 80
  study days. Live results change from run to run, so these are an example, not a benchmark.
- **The recorded sample** (Kubernetes) gives 10 resources after removing one duplicate link.
- **Quality:** 18 unit tests on classification, hour estimates, the search client and the
  scheduler (weekends, fractional hours, excluded items). Lint, format and a production build run
  in CI on every push.

![A second SQL search, edited: the list articles unchecked, weekends off, and the schedule recomputed to 80 study days](docs/img/plan-edited.png)

## Tech stack

JavaScript · React 18 · Vite · Express · SearXNG (open source, AGPL-3.0) · Bun · Biome · uv (for SearXNG's Python) · GitHub Actions

## Run it in 60 seconds

Needs [Bun](https://bun.sh) and [Node.js](https://nodejs.org) (Vite runs on it).

```bash
git clone https://github.com/mprathirao-stack/skill-mastery-scheduler && cd skill-mastery-scheduler
bun install
bun run demo          # sample mode; open http://localhost:5174
```

**Live search** needs SearXNG running locally (one-time install with
[uv](https://docs.astral.sh/uv/), a minute or two):

```bash
bun run search:setup  # downloads SearXNG into searxng-instance/ (git-ignored)
bun run search        # terminal 1: SearXNG on http://127.0.0.1:8888
bun run dev           # terminal 2: the app on http://localhost:5174
```

Other commands: `bun run check` (lint and format, unit tests, production build) and `bun test`.
No `.env` is needed; `server/.env.example` lists the optional overrides.

## How it works

```
 skill ──▶ server/index.js ──▶ webSearch.js ──▶ SearXNG (local, JSON)
                │                                  or the recorded sample
                ▼
        buildResources.js  ── dedupe, classify, estimate hours ──▶ resource list
                                                                         │
 browser:  edit list (reorder, uncheck, hours) ──▶ scheduler.js ──▶ day-by-day plan
```

- **`server/src/webSearch.js`**: sends one query to SearXNG and keeps each result's title, link
  and snippet. If SearXNG isn't running, the error says how to start it.
- **`server/src/buildResources.js`**: the rules. Removes duplicate links, labels each result a
  certification, course or other resource from its words, and reads a duration from its text
  ("30 hours", "4 weeks", "2 months"), falling back to 30, 15 or 10 hours by type.
- **`server/src/sampleSearch.js`**: in sample mode, returns the search saved in
  `server/fixtures/sample-search.json` instead of calling SearXNG.
- **`client/src/scheduler.js`**: one pure function. Walks the checked resources in order, fills
  each day up to the hours per day, skips weekends if asked, and returns the days, the total
  hours and the finish date. It runs in the browser, so every edit re-plans instantly.
- **`client/src/App.jsx`** and **`components/`**: the form, the editable list (drag to reorder)
  and the schedule.
- **`searxng/settings.yml`**: the only SearXNG settings the app changes: JSON output on, local only.

## What's next

See [`docs/roadmap.md`](docs/roadmap.md): tell articles about certifications apart from the
certifications themselves, save and share a plan, export it to a calendar, and track progress
against it so the finish date updates as you study.

## Docs

- [`docs/one-pager.md`](docs/one-pager.md): the problem, users, success metrics and scope
- [`docs/decisions.md`](docs/decisions.md): the decision log
- [`docs/roadmap.md`](docs/roadmap.md): milestones
- [`docs/resume-and-linkedin.md`](docs/resume-and-linkedin.md): résumé bullet and LinkedIn blurb

## License

MIT. See [LICENSE](LICENSE). SearXNG is downloaded separately and keeps its own AGPL-3.0 licence.
