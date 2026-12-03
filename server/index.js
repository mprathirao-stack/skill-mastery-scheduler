import "dotenv/config";
import cors from "cors";
import express from "express";
import { buildResources } from "./src/buildResources.js";
import { sampleSearch } from "./src/sampleSearch.js";
import { webSearch } from "./src/webSearch.js";

const useSample = process.env.SEARCH_MODE === "sample";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

app.post("/api/plan", async (req, res) => {
  const skill = (req.body?.skill || "").trim();
  if (!skill) {
    return res.status(400).json({ error: "skill is required" });
  }

  try {
    const { itemGroups, sample } = useSample ? sampleSearch() : await liveSearch(skill);
    const resources = buildResources(itemGroups);

    if (resources.length === 0) {
      return res.status(404).json({ error: `No results found for "${skill}".` });
    }

    res.json({ skill, resources, sample });
  } catch (err) {
    console.error(err);
    res.status(502).json({ error: err.message || "Search failed" });
  }
});

async function liveSearch(skill) {
  const currentYear = new Date().getFullYear();
  const itemGroups = await Promise.all([
    webSearch(`${skill} certification ${currentYear}`, { num: 6 }),
    webSearch(`${skill} learning roadmap course tutorial`, { num: 6 }),
  ]);
  return { itemGroups, sample: null };
}

const port = process.env.PORT || 5001;
app.listen(port, () => {
  console.log(
    `Skill scheduler API listening on http://localhost:${port}${useSample ? " (sample mode)" : ""}`,
  );
});
