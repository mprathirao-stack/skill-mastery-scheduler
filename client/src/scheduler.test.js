import { describe, expect, test } from "bun:test";
import { buildSchedule } from "./scheduler.js";

// 2026-12-07 is a Monday. Dates are built in local time, as the app does.
const MONDAY = new Date("2026-12-07T00:00:00");
const res = (id, estimatedHours, extra = {}) => ({ id, title: id, estimatedHours, ...extra });
const plan = (resources, options = {}) =>
  buildSchedule(resources, {
    hoursPerDay: 2,
    startDate: MONDAY,
    includeWeekends: true,
    ...options,
  });

describe("buildSchedule", () => {
  test("fills each day up to the daily hours, in the given order", () => {
    const { days, totalHours } = plan([res("A", 3), res("B", 3)]);
    expect(days.map((d) => d.allocations)).toEqual([
      [{ id: "A", title: "A", hours: 2 }],
      [
        { id: "A", title: "A", hours: 1 },
        { id: "B", title: "B", hours: 1 },
      ],
      [{ id: "B", title: "B", hours: 2 }],
    ]);
    expect(totalHours).toBe(6);
  });

  test("skips Saturdays and Sundays when weekends are off", () => {
    const { days, completionDate } = plan([res("A", 12)], { includeWeekends: false });
    expect(days.map((d) => d.date.getDay())).toEqual([1, 2, 3, 4, 5, 1]);
    expect(completionDate.toDateString()).toBe(new Date("2026-12-14T00:00:00").toDateString());
  });

  test("studies on weekends when they are on", () => {
    const { days } = plan([res("A", 14)]);
    expect(days).toHaveLength(7);
  });

  test("leaves out resources that are unchecked", () => {
    const { days, totalHours } = plan([res("A", 2), res("B", 4, { selected: false })]);
    expect(days).toHaveLength(1);
    expect(totalHours).toBe(2);
  });

  test("handles fractional daily hours without rounding drift", () => {
    const { days } = plan([res("A", 1)], { hoursPerDay: 0.3 });
    expect(days).toHaveLength(4); // 0.3 + 0.3 + 0.3 + 0.1
    expect(days.at(-1).allocations[0].hours).toBe(0.1);
  });

  test("returns an empty plan when nothing is selected", () => {
    const schedule = plan([res("A", 5, { selected: false })]);
    expect(schedule).toEqual({ days: [], totalHours: 0, completionDate: null });
  });

  test("gives a zero-hour resource a half-hour slot so it still appears", () => {
    const { days } = plan([res("A", 0)]);
    expect(days[0].allocations[0].hours).toBe(0.5);
  });
});
