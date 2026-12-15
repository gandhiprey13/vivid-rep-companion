import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";

import { WorkoutPlayer } from "@/components/WorkoutPlayer";
import { useToday } from "@/lib/store";
import { findWorkout, isWorkoutId } from "@/lib/training";

export const Route = createFileRoute("/play/$workoutId")({
  loader: ({ params }) => {
    if (!isWorkoutId(params.workoutId)) throw notFound();
    return null;
  },
  head: () => ({
    meta: [
      { title: "Workout in progress — Pulse" },
      { name: "description", content: "Follow the timer and move through your Pulse workout." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Workout in progress — Pulse" },
      {
        property: "og:description",
        content: "Follow the timer and move through your Pulse workout.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PlayPage,
  notFoundComponent: () => (
    <main className="mx-auto max-w-2xl px-4 pt-16 text-center">
      <h1 className="display text-5xl">Workout not found</h1>
      <Link to="/" className="mt-6 inline-block font-bold text-primary">
        Back to today
      </Link>
    </main>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => (
    <main className="mx-auto max-w-2xl px-4 pt-16 text-center">
      <h1 className="display text-5xl">This workout didn't load</h1>
      <p className="mt-2 text-sm text-muted-foreground">{error instanceof Error ? error.message : "Please try again."}</p>
      <Link to="/" className="mt-6 inline-block font-bold text-primary">
        Back to today
      </Link>
    </main>
  ),
});

function PlayPage() {
  const { workoutId } = Route.useParams();
  const today = useToday();
  // The timer only starts on the visitor's device, never while the page is prepared.
  const workout = today ? findWorkout(workoutId, today) : null;

  if (!workout) {
    return (
      <main className="mx-auto max-w-2xl px-4 pt-16">
        <p className="text-sm text-muted-foreground">Getting your workout ready…</p>
      </main>
    );
  }
  return <WorkoutPlayer key={workout.id} workout={workout} />;
}
