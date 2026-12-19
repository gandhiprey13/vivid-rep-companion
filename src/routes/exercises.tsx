import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";

import { AREAS, EXERCISES, type Area, type Place } from "@/lib/exercises";
import { cn } from "@/lib/utils";

interface ExerciseSearch {
  place?: Place;
  area?: Area;
}

const chipClass =
  "shrink-0 rounded-full border border-border px-4 py-2 text-sm font-bold text-muted-foreground transition-colors";
const chipActive = "border-transparent bg-gradient-primary text-primary-foreground";

export const Route = createFileRoute("/exercises")({
  validateSearch: (search: Record<string, unknown>): ExerciseSearch => {
    const place = search["place"];
    const area = AREAS.find((value) => value === search["area"]);
    return {
      ...(place === "home" || place === "gym" ? { place } : {}),
      ...(area ? { area } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Exercise library — Pulse" },
      {
        name: "description",
        content: "Home and gym exercises with photos, guidance videos and step-by-step form tips.",
      },
      { property: "og:title", content: "Exercise library — Pulse" },
      {
        property: "og:description",
        content: "Home and gym exercises with photos, guidance videos and step-by-step form tips.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ExercisesPage,
});

function ExercisesPage() {
  const { place, area } = Route.useSearch();
  const shown = EXERCISES.filter(
    (exercise) => (!place || exercise.place === place) && (!area || exercise.area === area),
  );

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-safe-nav">
      <h1 className="display text-6xl">Exercises</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {shown.length} moves. Tap one to see how it's done.
      </p>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Place">
        <Link
          to="/exercises"
          search={{ ...(area ? { area } : {}) }}
          className={cn(chipClass, !place && chipActive)}
        >
          All
        </Link>
        {(["home", "gym"] as const).map((value) => (
          <Link
            key={value}
            to="/exercises"
            search={{ place: value, ...(area ? { area } : {}) }}
            className={cn(chipClass, place === value && chipActive)}
          >
            {value === "home" ? "Home" : "Gym"}
          </Link>
        ))}
      </div>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Body area">
        <Link
          to="/exercises"
          search={{ ...(place ? { place } : {}) }}
          className={cn(chipClass, !area && chipActive)}
        >
          Whole body
        </Link>
        {AREAS.map((value) => (
          <Link
            key={value}
            to="/exercises"
            search={{ area: value, ...(place ? { place } : {}) }}
            className={cn(chipClass, area === value && chipActive)}
          >
            {value}
          </Link>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 rounded-3xl border border-border bg-surface p-6 text-center text-sm text-muted-foreground">
          No exercises match these filters yet.
        </p>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {shown.map((exercise, index) => (
            <li key={exercise.id}>
              <details className="group overflow-hidden rounded-3xl border border-border bg-surface">
                <summary className="relative isolate flex aspect-[16/10] cursor-pointer list-none flex-col justify-end p-4 [&::-webkit-details-marker]:hidden">
                  <img
                    src={exercise.image}
                    alt=""
                    loading={index < 2 ? "eager" : "lazy"}
                    width={720}
                    height={720}
                    className="absolute inset-0 -z-10 size-full object-cover"
                  />
                  <div className="absolute inset-0 -z-10 bg-scrim" />
                  <p className="text-[0.7rem] font-bold tracking-widest text-primary uppercase">
                    {exercise.place === "home" ? "Home" : "Gym"} · {exercise.area}
                  </p>
                  <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                    <h2 className="display truncate text-3xl">{exercise.name}</h2>
                    <ChevronDown
                      className="size-5 shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden
                    />
                  </div>
                </summary>
                <div className="p-4">
                  {exercise.video ? (
                    <video
                      src={exercise.video}
                      poster={exercise.image}
                      aria-label={`${exercise.name} guidance video`}
                      controls
                      muted
                      loop
                      playsInline
                      preload="none"
                      width={360}
                      height={360}
                      className="mb-4 aspect-square w-full rounded-2xl bg-card object-cover"
                    />
                  ) : null}
                  <p className="text-sm font-bold text-primary">{exercise.cue}</p>
                  <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
                    {exercise.steps.map((text, stepIndex) => (
                      <li key={text} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                        <span className="display text-lg text-foreground">{stepIndex + 1}</span>
                        <span>{text}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </details>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
