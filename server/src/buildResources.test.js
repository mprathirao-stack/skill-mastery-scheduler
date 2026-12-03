import { describe, expect, test } from "bun:test";
import { buildResources } from "./buildResources.js";

const item = (link, title, snippet = "") => ({ link, title, snippet });

describe("buildResources", () => {
  test("classifies certifications, courses and other resources", () => {
    const [cert, course, other] = buildResources([
      [
        item("https://a.example/blog", "Why containers matter"),
        item("https://b.example/cka", "Certified Kubernetes Administrator exam"),
        item("https://c.example/learn", "Kubernetes tutorial for beginners"),
      ],
    ]);
    expect([cert.type, course.type, other.type]).toEqual(["certification", "course", "resource"]);
  });

  test("sorts certifications first, then courses, then resources", () => {
    const types = buildResources([
      [
        item("https://a.example/1", "A blog post"),
        item("https://a.example/2", "A video course"),
        item("https://a.example/3", "An exam guide"),
      ],
    ]).map((r) => r.type);
    expect(types).toEqual(["certification", "course", "resource"]);
  });

  test("removes the same link found by two searches", () => {
    const shared = item("https://kubernetes.io/training/", "Kubernetes Training and Certification");
    const resources = buildResources([[shared], [shared, item("https://x.example", "Other")]]);
    expect(resources).toHaveLength(2);
  });

  test("skips results with no link", () => {
    expect(buildResources([[{ title: "No link" }]])).toEqual([]);
  });

  test("reads a duration from the text when there is one", () => {
    const hours = (snippet) =>
      buildResources([[item("https://x.example", "Course", snippet)]])[0].estimatedHours;
    expect(hours("Finish in 12 hours")).toBe(12);
    expect(hours("A 4 week program")).toBe(40); // 10 study hours a week
    expect(hours("Takes 2 months")).toBe(80); // 40 study hours a month
    expect(hours("About 1.5 hours of video")).toBe(2); // rounded
  });

  test("falls back to a default per type when no duration is mentioned", () => {
    const [cert, course, other] = buildResources([
      [
        item("https://a.example", "Some certification"),
        item("https://b.example", "Some course"),
        item("https://c.example", "Some page"),
      ],
    ]);
    expect([cert.estimatedHours, course.estimatedHours, other.estimatedHours]).toEqual([
      30, 15, 10,
    ]);
  });

  test("shows the site name without www", () => {
    const [r] = buildResources([[item("https://www.coursera.org/x", "Roadmap")]]);
    expect(r.source).toBe("coursera.org");
  });
});
