import { afterEach, describe, expect, test } from "bun:test";
import { sampleSearch } from "./sampleSearch.js";
import { webSearch } from "./webSearch.js";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

describe("webSearch", () => {
  test("asks SearXNG for JSON and keeps title, link and snippet", async () => {
    let requested;
    globalThis.fetch = async (url) => {
      requested = new URL(url);
      return Response.json({
        results: [
          { title: "One", url: "https://one.example", content: "first" },
          { title: "Two", url: "https://two.example" },
          { title: "Three", url: "https://three.example", content: "third" },
        ],
      });
    };
    const items = await webSearch("sql course", { num: 2 });
    expect(requested.searchParams.get("q")).toBe("sql course");
    expect(requested.searchParams.get("format")).toBe("json");
    expect(items).toEqual([
      { title: "One", link: "https://one.example", snippet: "first" },
      { title: "Two", link: "https://two.example", snippet: "" },
    ]);
  });

  test("explains what to do when SearXNG isn't running", async () => {
    globalThis.fetch = async () => {
      throw new TypeError("connection refused");
    };
    await expect(webSearch("sql")).rejects.toThrow(/bun run search/);
  });

  test("reports SearXNG errors with the status code", async () => {
    globalThis.fetch = async () => new Response("busy", { status: 429 });
    await expect(webSearch("sql")).rejects.toThrow("SearXNG error (429)");
  });
});

describe("sampleSearch", () => {
  test("returns the recorded results and says they are a sample", () => {
    const { itemGroups, sample } = sampleSearch();
    expect(itemGroups).toHaveLength(2);
    expect(itemGroups.every((group) => group.length > 0)).toBe(true);
    expect(sample.skill).toBe("Kubernetes");
  });
});
