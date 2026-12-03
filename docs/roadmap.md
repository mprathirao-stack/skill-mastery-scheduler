# Roadmap

| Milestone | What | Status |
|---|---|---|
| M1. Working app | Search through SearXNG, classify and estimate, editable list, day-by-day schedule | Done |
| M2. Ready to share | Sample mode, unit tests, one-command check and CI, SearXNG installed with uv, docs | Done |
| M3. Better estimates | Tell articles *about* certifications from the certifications themselves; read "30 days" and "self-paced" | Next |
| M4. Keep the plan | Save and reload a plan in the browser; share it as a link | Planned |
| M5. Calendar and progress | Export the plan as an .ics calendar; mark sessions done and re-forecast the finish date | Planned |
| M6. Hosted demo | Publish the sample mode as a static site | Planned |

## What I'd do differently

- Write the tests for the scheduler first. The weekend and fractional-hour cases are where
  scheduling bugs hide, and they are easier to pin down before the UI exists.
- Pin the SearXNG version the app was tested with, rather than taking the latest each install.
