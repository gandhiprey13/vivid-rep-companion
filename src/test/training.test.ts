import { describe, expect, it } from "vitest";

import { WORKOUTS } from "@/lib/exercises";
import { buildSteps, computeStreak, dailyWorkout } from "@/lib/training";

describe("streak", () => {
  it("counts days in a row ending today", () => {
    expect(
      computeStreak(["2026-12-15", "2026-12-14", "2026-12-13", "2026-12-10"], "2026-12-15"),
    ).toBe(3);
  });

  it("stays alive while today is still open", () => {
    expect(computeStreak(["2026-12-14", "2026-12-13"], "2026-12-15")).toBe(2);
  });

  it("resets after a missed day", () => {
    expect(computeStreak(["2026-12-13"], "2026-12-15")).toBe(0);
  });

  it("counts across a month boundary", () => {
    expect(computeStreak(["2026-12-01", "2026-11-30"], "2026-12-01")).toBe(2);
  });
});

describe("daily workout", () => {
  it("is the same all day and changes the next day", () => {
    const today = dailyWorkout("2026-12-15", "home").items.map((i) => i.exerciseId);
    expect(dailyWorkout("2026-12-15", "home").items.map((i) => i.exerciseId)).toEqual(today);
    const week = ["16", "17", "18", "19", "20"].map((day) =>
      dailyWorkout(`2026-12-${day}`, "home")
        .items.map((i) => i.exerciseId)
        .join(),
    );
    expect(week.some((mix) => mix !== today.join())).toBe(true);
  });

  it("uses only gym exercises at the gym", () => {
    const gymIds = new Set([
      "bench-press",
      "deadlift",
      "shoulder-press",
      "lat-pulldown",
      "bicep-curl",
      "barbell-squat",
    ]);
    expect(dailyWorkout("2026-12-15", "gym").items.every((i) => gymIds.has(i.exerciseId))).toBe(
      true,
    );
  });
});

describe("workout steps", () => {
  it("puts a rest between every move and none after the last", () => {
    const workout = WORKOUTS.find((w) => w.id === "core-crusher");
    if (!workout) throw new Error("missing workout");
    const steps = buildSteps(workout);
    // 4 moves x 2 rounds = 8 moves, with 7 rests between them.
    expect(steps.filter((s) => s.kind === "work")).toHaveLength(8);
    expect(steps.filter((s) => s.kind === "rest")).toHaveLength(7);
    expect(steps.at(-1)?.kind).toBe("work");
  });
});
