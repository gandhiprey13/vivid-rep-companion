import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { ChevronLeft, Play } from "lucide-react";

import { getExercise } from "@/lib/exercises";
import { useToday } from "@/lib/store";
import { estimateMinutes, findWorkout, isWorkoutId } from "@/lib/training";

export const Route = createFileRoute("/workouts/$workoutId")({
  loader: ({ params }) => {
    if (!isWorkoutId(params.workoutId)) throw notFound();
    return null;
  },
  head: () => ({
    meta: [
      { title: "Workout — Pulse" },
      { name: "description", content: "See every move in this Pulse workout before you start." },
      { property: "og:title", content: "Workout — Pulse" },
      {
        property: "og:description",
        content: "See every move in this Pulse workout before you start.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WorkoutDetail,
  notFoundComponent: () => (
    <main className="mx-auto max-w-2xl px-4 pt-16 pb-safe-nav text-center">
      <h1 className="display text-5xl">Workout not found</h1>
      <Link to="/" className="mt-6 inline-block font-bold text-primary">
        Back to today
      </Link>
    </main>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="mx-auto max-w-2xl px-4 pt-16 pb-safe-nav text-center">
      <h1 className="display text-5xl">This workout didn't load</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error instanceof Error ? error.message : "Please try again."}</p>
      <Link to="/" className="mt-6 inline-block font-bold text-primary">
        Back to today
      </Link>
    </main>
  ),
});

function WorkoutDetail() {
  const { workoutId } = Route.useParams();
  const today = useToday();
  const workout = findWorkout(workoutId, today);

  if (!workout) {
    return (
      <main className="mx-auto max-w-2xl px-4 pt-16 pb-safe-nav">
        <p className="text-sm text-muted-foreground">Getting today's mix ready…</p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl pb-safe-nav">
      <div className="relative isolate flex aspect-[4/5] max-h-[30rem] w-full flex-col justify-between overflow-hidden p-4 sm:rounded-b-[2rem]">
        <img
          src={workout.image}
          alt=""
          fetchPriority="high"
          width={800}
          height={1000}
          className="absolute inset-0 -z-10 size-full object-cover"
        />
        <div className="absolute inset-0 -z-10 bg-scrim" />
        <Link
          to="/"
          aria-label="Back"
          className="flex size-11 items-center justify-center rounded-full border border-border bg-background/60 backdrop-blur-md"
        >
          <ChevronLeft className="size-5" aria-hidden />
        </Link>
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">
            {workout.place === "home" ? "Home" : "Gym"} · {workout.level}
          </p>
          <h1 className="display mt-2 text-6xl">{workout.name}</h1>
          <p className="mt-3 text-sm text-muted-foreground">{workout.tagline}</p>
        </div>
      </div>

      <div className="px-4">
        <dl className="mt-4 grid grid-cols-3 gap-3">
          {[
            { label: "Minutes", value: estimateMinutes(workout) },
            { label: "Moves", value: workout.items.length },
            { label: "Rest sec", value: workout.rest },
          ].map((stat) => (
            <div key={stat.label} className="rounded-3xl border border-border bg-surface p-4">
              <dd className="display text-4xl text-primary">{stat.value}</dd>
              <dt className="mt-1 text-xs font-semibold text-muted-foreground">{stat.label}</dt>
            </div>
          ))}
        </dl>

        <h2 className="display mt-8 text-3xl">
          The moves{workout.rounds > 1 ? ` · ${workout.rounds} rounds` : ""}
        </h2>
        <ol className="mt-4 space-y-2">
          {workout.items.map((item, index) => {
            const exercise = getExercise(item.exerciseId);
            return (
              <li
                key={`${item.exerciseId}-${index}`}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border border-border bg-surface p-2 pr-4"
              >
                <img
                  src={exercise.image}
                  alt=""
                  loading="lazy"
                  width={72}
                  height={72}
                  className="size-18 rounded-2xl object-cover"
                />
                <div className="min-w-0">
                  <p className="truncate font-bold">{exercise.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{exercise.cue}</p>
                </div>
                <p className="display text-2xl text-primary">
                  {item.seconds !== undefined
                    ? `${item.seconds}s`
                    : `${item.sets ?? 1}×${item.reps ?? 0}`}
                </p>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="sticky bottom-24 z-30 mt-6 px-4">
        <Link
          to="/play/$workoutId"
          params={{ workoutId: workout.id }}
          className="flex items-center justify-center gap-2 rounded-full bg-gradient-primary px-6 py-4 text-base font-extrabold text-primary-foreground shadow-glow"
        >
          <Play className="size-5 fill-current" aria-hidden />
          Start workout
        </Link>
      </div>
    </main>
  );
}
