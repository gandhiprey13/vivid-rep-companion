import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame } from "lucide-react";

import { usePulse, useToday } from "@/lib/store";
import { computeStreak, computeVoltage, keyToDate, lastSevenDays } from "@/lib/training";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Your progress — Pulse" },
      {
        name: "description",
        content: "Your streak, weekly minutes and workout history, updated after every workout.",
      },
      { property: "og:title", content: "Your progress — Pulse" },
      {
        property: "og:description",
        content: "Your streak, weekly minutes and workout history, updated after every workout.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const { sessions } = usePulse();
  const today = useToday();

  const streak = today
    ? computeStreak(
        sessions.map((s) => s.dateKey),
        today,
      )
    : 0;
  const totalMinutes = Math.round(sessions.reduce((sum, s) => sum + s.seconds, 0) / 60);
  const totalKcal = sessions.reduce((sum, s) => sum + s.kcal, 0);

  const days = today ? lastSevenDays(today) : [];
  const bars = days.map((key) => ({
    key,
    label: keyToDate(key).toLocaleDateString("en", { weekday: "short" }),
    minutes: Math.round(
      sessions.filter((s) => s.dateKey === key).reduce((sum, s) => sum + s.seconds, 0) / 60,
    ),
    trained: sessions.some((s) => s.dateKey === key),
  }));
  const peak = Math.max(1, ...bars.map((bar) => bar.minutes));

  return (
    <main className="mx-auto max-w-2xl px-4 pt-6 pb-safe-nav">
      <h1 className="display text-6xl">Progress</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Updates by itself after every workout. Saved on this device.
      </p>

      <p className="mt-2 text-sm font-bold text-primary" data-testid="total-voltage">
        {computeVoltage(sessions.length)} Voltage
        <span className="ml-2 text-xs font-semibold text-muted-foreground">Total earned</span>
      </p>

      <section className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 rounded-[2rem] border border-border bg-surface p-5 shadow-glow">
        <div className="flex size-16 items-center justify-center rounded-full bg-ember/15">
          <Flame className="size-8 text-ember" aria-hidden />
        </div>
        <div className="min-w-0">
          <p className="display text-7xl" data-testid="streak">
            {streak}
          </p>
          <p className="text-sm font-semibold text-muted-foreground">day streak</p>
        </div>
      </section>

      <dl className="mt-3 grid grid-cols-3 gap-3">
        {[
          { label: "Workouts", value: sessions.length },
          { label: "Minutes", value: totalMinutes },
          { label: "Kcal est.", value: totalKcal },
        ].map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-border bg-surface p-4">
            <dd className="display text-4xl text-primary">{stat.value}</dd>
            <dt className="mt-1 text-xs font-semibold text-muted-foreground">{stat.label}</dt>
          </div>
        ))}
      </dl>

      <section className="mt-8">
        <h2 className="display text-3xl">Last 7 days</h2>
        <div className="mt-4 grid h-44 grid-cols-7 items-end gap-2 rounded-3xl border border-border bg-surface p-4">
          {bars.map((bar) => (
            <div key={bar.key} className="flex h-full flex-col items-center justify-end gap-2">
              <span className="text-[0.65rem] font-bold text-muted-foreground">
                {bar.trained ? `${bar.minutes}m` : ""}
              </span>
              <div
                className={cn(
                  "w-full rounded-full",
                  bar.trained ? "bg-gradient-primary" : "bg-muted",
                )}
                style={{
                  height: bar.trained ? `${Math.max(12, (bar.minutes / peak) * 100)}%` : "8%",
                }}
              />
              <span className="text-[0.65rem] font-semibold text-muted-foreground">
                {bar.label}
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="display text-3xl">History</h2>
        {sessions.length === 0 ? (
          <div className="mt-4 rounded-3xl border border-border bg-surface p-6 text-center">
            <p className="text-sm text-muted-foreground">
              No workouts yet. Finish one and it shows up here.
            </p>
            <Link to="/" className="mt-4 inline-block font-bold text-primary">
              Go to today's workout
            </Link>
          </div>
        ) : (
          <ul className="mt-4 space-y-2">
            {sessions.slice(0, 30).map((session) => (
              <li
                key={session.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-3xl border border-border bg-surface p-4"
              >
                <div className="min-w-0">
                  <p className="truncate font-bold">{session.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {keyToDate(session.dateKey).toLocaleDateString("en", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                    })}{" "}
                    · {session.moves} moves · {session.kcal} kcal est.
                  </p>
                </div>
                <p className="display text-2xl text-primary">
                  {Math.max(1, Math.round(session.seconds / 60))} min
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
