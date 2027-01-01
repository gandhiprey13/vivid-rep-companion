import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Flame, Play, Shuffle } from "lucide-react";

import { PlaceToggle } from "@/components/PlaceToggle";
import { WorkoutCard } from "@/components/WorkoutCard";
import { WORKOUTS } from "@/lib/exercises";
import { setPlace, usePulse, useToday } from "@/lib/store";
import {
  computeStreak,
  computeVoltage,
  dailyWorkout,
  estimateMinutes,
  keyToDate,
  lastSevenDays,
  mixId,
} from "@/lib/training";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Pulse — Offline Fitness" },
      {
        name: "description",
        content:
          "A fresh home or gym workout every day, guided timers and progress that updates itself. Works without internet.",
      },
      { property: "og:title", content: "Pulse — Offline Fitness" },
      {
        property: "og:description",
        content:
          "A fresh home or gym workout every day, guided timers and progress that updates itself.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { place, sessions } = usePulse();
  const today = useToday();
  const navigate = useNavigate();
  const daily = today ? dailyWorkout(today, place) : null;

  const streak = today
    ? computeStreak(
        sessions.map((s) => s.dateKey),
        today,
      )
    : 0;
  const week = today ? new Set(lastSevenDays(today)) : new Set<string>();
  const weekSessions = sessions.filter((session) => week.has(session.dateKey));
  const weekMinutes = Math.round(weekSessions.reduce((sum, s) => sum + s.seconds, 0) / 60);
  const weekKcal = weekSessions.reduce((sum, s) => sum + s.kcal, 0);
  const doneToday = today ? sessions.some((s) => s.dateKey === today) : false;

  const dateLabel = today
    ? keyToDate(today).toLocaleDateString("en", { weekday: "long", day: "numeric", month: "short" })
    : "Today";

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-safe-nav">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/favicon.svg" alt="" width={36} height={36} className="size-9 rounded-xl" />
          <span className="display text-3xl">Pulse</span>
        </div>
        <Link
          to="/progress"
          className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-3.5 py-2 text-sm font-bold"
          aria-label={`${streak} day streak, open progress`}
        >
          <Flame className="size-4 text-ember" aria-hidden />
          {streak}
        </Link>
      </header>

      <p className="mt-3 text-xs text-muted-foreground">
        No account needed. Your progress saves on this device.
        <br />
        Daily Voltage is your XP for completing workouts.
      </p>

      <p className="mt-2 text-sm font-bold text-primary" data-testid="total-voltage">
        {computeVoltage(sessions.length)} Voltage
        <span className="ml-2 text-xs font-semibold text-muted-foreground">Total earned</span>
      </p>

      <div className="mt-5">
        <PlaceToggle value={place} onChange={setPlace} />
      </div>

      <section
        aria-label="Today's workout"
        className="relative isolate mt-5 flex aspect-[4/5] max-h-[34rem] w-full flex-col justify-end overflow-hidden rounded-[2rem] border border-border bg-card p-5 shadow-glow"
      >
        {daily ? (
          <img
            src={daily.image}
            alt=""
            fetchPriority="high"
            width={720}
            height={720}
            className="absolute inset-0 -z-10 size-full object-cover"
          />
        ) : null}
        <div className="absolute inset-0 -z-10 bg-scrim" />
        <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">
          {doneToday ? "Done today · " : ""}
          {dateLabel}
        </p>
        <h1 className="display mt-2 text-6xl sm:text-7xl">
          {daily ? daily.name : "Today's workout"}
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          {daily
            ? `${estimateMinutes(daily)} min · ${daily.items.length} moves · new mix tomorrow`
            : "Getting today's mix ready…"}
        </p>
        {daily ? (
          <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
            <Link
              to="/play/$workoutId"
              params={{ workoutId: daily.id }}
              className="flex items-center justify-center gap-2 rounded-full bg-gradient-primary px-6 py-4 text-base font-extrabold text-primary-foreground"
            >
              <Play className="size-5 fill-current" aria-hidden />
              Start workout
            </Link>
            <Link
              to="/workouts/$workoutId"
              params={{ workoutId: daily.id }}
              className="flex items-center justify-center rounded-full border border-border bg-background/60 px-5 py-4 text-sm font-bold backdrop-blur-md"
            >
              Details
            </Link>
          </div>
        ) : null}
      </section>

      <section aria-label="This week" className="mt-4 grid grid-cols-3 gap-3">
        {[
          { label: "Workouts", value: weekSessions.length },
          { label: "Minutes", value: weekMinutes },
          { label: "Kcal est.", value: weekKcal },
        ].map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-border bg-surface p-4">
            <p className="display text-4xl text-primary">{stat.value}</p>
            <p className="mt-1 text-xs font-semibold text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </section>
      <p className="mt-2 text-xs text-muted-foreground">Last 7 days</p>

      <section className="mt-8">
        <h2 className="display text-3xl">{place === "home" ? "Home workouts" : "Gym workouts"}</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {place === "home" ? "No equipment needed." : "Barbells, dumbbells and machines."}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {WORKOUTS.filter((workout) => workout.place === place).map((workout) => (
            <WorkoutCard key={workout.id} workout={workout} />
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            void navigate({
              to: "/workouts/$workoutId",
              params: { workoutId: mixId(place, Math.floor(Math.random() * 1_000_000) + 1) },
            })
          }
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-border bg-surface px-6 py-4 text-sm font-bold"
        >
          <Shuffle className="size-4 text-primary" aria-hidden />
          Shuffle a new workout
        </button>
        <p className="mt-2 text-center text-xs text-muted-foreground">
          Never the same twice: every tap builds a fresh {place === "home" ? "home" : "gym"} mix.
        </p>
      </section>

      <footer className="mt-10 text-center text-xs text-muted-foreground">
        <Link to="/privacy" className="font-semibold underline underline-offset-4">
          Privacy policy
        </Link>
      </footer>
    </main>
  );
}
