import { Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";

import type { Workout } from "@/lib/exercises";
import { estimateMinutes } from "@/lib/training";

export function WorkoutCard({ workout }: { workout: Workout }) {
  return (
    <Link
      to="/workouts/$workoutId"
      params={{ workoutId: workout.id }}
      className="group relative isolate block aspect-[4/5] overflow-hidden rounded-3xl border border-border bg-card"
    >
      <img
        src={workout.image}
        alt=""
        loading="lazy"
        width={800}
        height={1000}
        className="absolute inset-0 -z-10 size-full object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 -z-10 bg-scrim" />
      <div className="flex h-full flex-col justify-end p-4">
        <p className="text-[0.7rem] font-bold tracking-widest text-primary uppercase">
          {workout.level}
        </p>
        <h3 className="display mt-1 text-2xl text-foreground">{workout.name}</h3>
        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
          <Clock className="size-3.5" aria-hidden />
          {estimateMinutes(workout)} min · {workout.items.length} moves
        </p>
      </div>
    </Link>
  );
}
