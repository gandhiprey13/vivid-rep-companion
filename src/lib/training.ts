import {
  EXERCISES,
  WORKOUTS,
  getExercise,
  type Exercise,
  type Place,
  type Workout,
} from "./exercises";

/** Seconds one counted set is assumed to take when estimating a workout's length. */
const SECONDS_PER_SET = 40;
const KCAL_PER_MINUTE = 7;
export const VOLTAGE_PER_WORKOUT = 20;

/** Lifetime Voltage follows the completed workouts saved on this device. */
export function computeVoltage(completedWorkouts: number): number {
  return completedWorkouts * VOLTAGE_PER_WORKOUT;
}

export type Step =
  | { kind: "work"; exercise: Exercise; seconds?: number; reps?: number; label: string }
  | { kind: "rest"; seconds: number; next: Exercise };

export function buildSteps(workout: Workout): Step[] {
  const work: Step[] = [];
  for (let round = 1; round <= workout.rounds; round++) {
    for (const item of workout.items) {
      const exercise = getExercise(item.exerciseId);
      const sets = item.sets ?? 1;
      for (let set = 1; set <= sets; set++) {
        const label =
          sets > 1
            ? `Set ${set} of ${sets}`
            : workout.rounds > 1
              ? `Round ${round} of ${workout.rounds}`
              : "";
        work.push({
          kind: "work",
          exercise,
          label,
          ...(item.seconds !== undefined ? { seconds: item.seconds } : {}),
          ...(item.reps !== undefined ? { reps: item.reps } : {}),
        });
      }
    }
  }
  const steps: Step[] = [];
  work.forEach((step, index) => {
    steps.push(step);
    const next = work[index + 1];
    if (next && next.kind === "work") {
      steps.push({ kind: "rest", seconds: workout.rest, next: next.exercise });
    }
  });
  return steps;
}

export function estimateSeconds(workout: Workout): number {
  return buildSteps(workout).reduce((total, step) => total + (step.seconds ?? SECONDS_PER_SET), 0);
}

export function estimateMinutes(workout: Workout): number {
  return Math.max(1, Math.round(estimateSeconds(workout) / 60));
}

export function estimateKcal(seconds: number): number {
  return Math.round((seconds / 60) * KCAL_PER_MINUTE);
}

export function countMoves(workout: Workout): number {
  return workout.items.length;
}

// ---- Dates -------------------------------------------------------------

/** Local calendar day as YYYY-MM-DD. */
export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function keyToDate(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1);
}

export function shiftKey(key: string, days: number): string {
  const date = keyToDate(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

/**
 * Days in a row with at least one workout. The streak stays alive through
 * today: it counts back from today, or from yesterday when today is still open.
 */
export function computeStreak(workoutDays: Iterable<string>, today: string): number {
  const days = new Set(workoutDays);
  let cursor = days.has(today) ? today : shiftKey(today, -1);
  let streak = 0;
  while (days.has(cursor)) {
    streak++;
    cursor = shiftKey(cursor, -1);
  }
  return streak;
}

export function lastSevenDays(today: string): string[] {
  return Array.from({ length: 7 }, (_, index) => shiftKey(today, index - 6));
}

// ---- Daily workout -----------------------------------------------------

const DAILY_NAMES = [
  "Momentum",
  "Afterburn",
  "Daybreak",
  "Voltage",
  "Tempo",
  "Overdrive",
  "Ironclad",
  "Spark",
];

function hash(text: string): number {
  let value = 2166136261;
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const DAILY_IDS: Record<Place, string> = { home: "daily-home", gym: "daily-gym" };

/** Seconds a gym cardio machine is used for; other gym moves are counted in reps. */
const GYM_CARDIO_SECONDS = 120;

/** The same seed and place always give the same workout. */
function mixWorkout(
  seed: string,
  place: Place,
  base: { id: string; name?: string; tagline: string },
): Workout {
  const random = seededRandom(hash(seed));
  const pool = EXERCISES.filter((exercise) => exercise.place === place);
  for (let index = pool.length - 1; index > 0; index--) {
    const swap = Math.floor(random() * (index + 1));
    const a = pool[index];
    const b = pool[swap];
    if (a && b) {
      pool[index] = b;
      pool[swap] = a;
    }
  }
  const picked = pool.slice(0, place === "home" ? 5 : 4);
  const name = DAILY_NAMES[Math.floor(random() * DAILY_NAMES.length)] ?? "Momentum";
  const first = picked[0];
  return {
    id: base.id,
    name: base.name ?? `Daily ${name}`,
    place,
    tagline: base.tagline,
    image: first ? first.image : "",
    level: "Intermediate",
    rounds: place === "home" ? 2 : 1,
    rest: place === "home" ? 20 : 60,
    items: picked.map((exercise) =>
      place === "home"
        ? { exerciseId: exercise.id, seconds: 40 }
        : exercise.area === "Cardio"
          ? { exerciseId: exercise.id, seconds: GYM_CARDIO_SECONDS }
          : { exerciseId: exercise.id, reps: 10, sets: 3 },
    ),
  };
}

/** The same day and place always give the same workout; a new day gives a new one. */
export function dailyWorkout(today: string, place: Place): Workout {
  return mixWorkout(`${today}:${place}`, place, {
    id: DAILY_IDS[place],
    tagline: "Fresh mix for today. A new one arrives tomorrow.",
  });
}

// ---- Endless mixes -----------------------------------------------------

const MIX_ID = /^mix-(home|gym)-(\d{1,9})$/;

export function mixId(place: Place, number: number): string {
  return `mix-${place}-${number}`;
}

/** Every mix number is its own workout, so there is always another one to try. */
export function mixFromId(id: string): Workout | null {
  const match = MIX_ID.exec(id);
  if (!match) return null;
  const place: Place = match[1] === "gym" ? "gym" : "home";
  const number = match[2] ?? "0";
  return mixWorkout(`mix:${number}:${place}`, place, {
    id,
    name: `Mix #${number}`,
    tagline: "A shuffled workout. Tap shuffle for another.",
  });
}

export function isWorkoutId(id: string): boolean {
  return (
    id === DAILY_IDS.home ||
    id === DAILY_IDS.gym ||
    MIX_ID.test(id) ||
    WORKOUTS.some((w) => w.id === id)
  );
}

/** Daily workouts need today's date, which only the visitor's device knows. */
export function findWorkout(id: string, today: string | null): Workout | null {
  const preset = WORKOUTS.find((workout) => workout.id === id);
  if (preset) return preset;
  const mix = mixFromId(id);
  if (mix) return mix;
  if (!today) return null;
  if (id === DAILY_IDS.home) return dailyWorkout(today, "home");
  if (id === DAILY_IDS.gym) return dailyWorkout(today, "gym");
  return null;
}
