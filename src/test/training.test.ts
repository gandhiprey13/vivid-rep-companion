import { describe, expect, it } from "vitest";

import { EXERCISES, WORKOUTS } from "@/lib/exercises";
import {
  buildSteps,
  computeStreak,
  computeVoltage,
  dailyWorkout,
  findWorkout,
  isWorkoutId,
  mixId,
} from "@/lib/training";

describe("total Voltage", () => {
  it("starts at zero and adds 20 for every completed workout, including saved history", () => {
    expect(computeVoltage(0)).toBe(0);
    expect(computeVoltage(1)).toBe(20);
    expect(computeVoltage(2)).toBe(40);
    expect(computeVoltage(15)).toBe(300);
  });
});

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
    const gymIds = new Set(EXERCISES.filter((e) => e.place === "gym").map((e) => e.id));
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

describe("endless mixes", () => {
  it("gives a workout for any mix number, for home and gym", () => {
    for (const place of ["home", "gym"] as const) {
      const allowed = new Set(EXERCISES.filter((e) => e.place === place).map((e) => e.id));
      for (const number of [1, 42, 999999]) {
        const id = mixId(place, number);
        expect(isWorkoutId(id)).toBe(true);
        const workout = findWorkout(id, null);
        expect(workout?.items.length).toBeGreaterThan(0);
        expect(workout?.items.every((i) => allowed.has(i.exerciseId))).toBe(true);
      }
    }
  });

  it("keeps a mix the same when reopened and varies between numbers", () => {
    const ids = (number: number) =>
      findWorkout(mixId("home", number), null)
        ?.items.map((i) => i.exerciseId)
        .join();
    expect(ids(7)).toEqual(ids(7));
    expect(new Set([1, 2, 3, 4, 5, 6].map(ids)).size).toBeGreaterThan(1);
  });
});
