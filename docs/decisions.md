# Decision log

**D1. Self-hosted open-source search.** The backend queries a local SearXNG instance, an
open-source metasearch engine, instead of a commercial search API. Nobody needs a key, an
account or a card to run it, and there is no per-query cost. Trade-off: one more thing to
install, and results depend on what the upstream engines return that day.

**D2. Two queries per skill.** One for certifications in the current year, one for courses,
tutorials and roadmaps, six results each, merged with duplicate links removed. The year keeps
certification results current; the second query finds the learning material. Trade-off: twelve
results is a short list, chosen so the plan stays readable.

**D3. Simple rules for type and hours, not an AI model.** A result is a certification if its
text mentions a certification, exam or credential, a course if it mentions a course, tutorial,
bootcamp, training, roadmap or guide, and otherwise a resource. Hours come from the text when it
gives a duration (hours; weeks at 10 study hours each; months at 40), else 30, 15 or 10 by type.
Every estimate can be explained in one sentence. Trade-off: articles about certifications are
labelled certifications, and a duration in a comment snippet ("a 4 hour course") can be picked
up for the wrong item. That is why D4 exists.

**D4. Estimates are a starting point, and the person can change them.** Every item can be
reordered, unchecked or given new hours, and the plan recomputes at once. Trade-off: changes are
held in the page only; refreshing starts over (saving is on the roadmap).

**D5. The scheduler is one pure function in the browser.** `buildSchedule` takes the list and
the settings and returns the days, total hours and finish date. No server round trip on each
edit, and it is easy to test (weekends, fractional hours, excluded items). It keeps the user's
order and fills each day up to the hours per day, splitting an item across days. Trade-off: no
optimisation, so a day can hold the end of one course and the start of the next.

**D6. A sample mode with one real, recorded search.** `bun run demo` answers every search with
results recorded from SearXNG on 2026-12-02 for "Kubernetes", and the page says so. A reviewer
can try the app in a minute. Trade-off: the results don't match what you type in sample mode.

**D7. SearXNG settings live in the repo; its code doesn't.** `searxng/settings.yml` holds only
the two changes the app needs (JSON output, bound to localhost) on top of SearXNG's defaults.
The setup script downloads SearXNG and installs it with uv; the run script makes a fresh secret
at each start, so no secret is stored. Trade-off: the download tracks SearXNG's latest version,
which could change under the app.
