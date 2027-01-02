import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Check,
  ChevronLeft,
  Flame,
  Music,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  X,
} from "lucide-react";

import heavySet from "@/assets/music/heavy-set.mp3.asset.json";
import powerDrive from "@/assets/music/power-drive.mp3.asset.json";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import type { Workout } from "@/lib/exercises";
import { addSession, usePulse, type Session } from "@/lib/store";
import { buildSteps, computeStreak, dateKey, estimateKcal, VOLTAGE_PER_WORKOUT } from "@/lib/training";
import { cn } from "@/lib/utils";

const RING_RADIUS = 54;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

export function WorkoutPlayer({ workout }: { workout: Workout }) {
  const steps = useMemo(() => buildSteps(workout), [workout]);
  const [index, setIndex] = useState(0);
  const [remaining, setRemaining] = useState(steps[0]?.seconds ?? 0);
  const [running, setRunning] = useState(true);
  const [finished, setFinished] = useState<Session | null>(null);
  const startedAt = useRef<number | null>(null);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [music, setMusic] = useState(false);

  // Music only ever starts from a tap, and stops when the workout screen closes.
  const toggleMusic = () => {
    const player = audio.current;
    if (!player) return;
    if (music) {
      player.pause();
      setMusic(false);
    } else {
      void player.play().then(
        () => setMusic(true),
        () => setMusic(false),
      );
    }
  };

  const step = steps[index];
  const timed = step?.seconds !== undefined;

  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const goTo = useCallback(
    (next: number) => {
      const target = steps[next];
      if (!target) return;
      setIndex(next);
      setRemaining(target.seconds ?? 0);
    },
    [steps],
  );

  const finish = useCallback(() => {
    const now = Date.now();
    const seconds = Math.max(1, Math.round((now - (startedAt.current ?? now)) / 1000));
    const session: Session = {
      id: String(now),
      workoutId: workout.id,
      name: workout.name,
      dateKey: dateKey(new Date(now)),
      finishedAt: now,
      seconds,
      moves: steps.filter((s) => s.kind === "work").length,
      kcal: estimateKcal(seconds),
    };
    addSession(session);
    setFinished(session);
  }, [steps, workout]);

  const advance = useCallback(() => {
    if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(120);
    if (index >= steps.length - 1) finish();
    else goTo(index + 1);
  }, [finish, goTo, index, steps.length]);

  // Count down one second at a time while a timed step is running.
  useEffect(() => {
    if (!running || !timed || finished) return;
    const timer = window.setInterval(() => setRemaining((value) => value - 1), 1000);
    return () => window.clearInterval(timer);
  }, [running, timed, finished, index]);

  useEffect(() => {
    if (timed && !finished && remaining <= 0) advance();
  }, [advance, finished, remaining, timed]);

  if (finished) return <Finished session={finished} />;
  if (!step) return null;

  const total = step.seconds ?? 0;
  const fraction = timed && total > 0 ? Math.max(0, remaining) / total : 1;
  const exercise = step.kind === "work" ? step.exercise : step.next;
  const completedWork = steps.slice(0, index + 1).filter((s) => s.kind === "work").length;
  const workTotal = steps.filter((s) => s.kind === "work").length;
  // During rest, the counter points at the upcoming move, including right after Skip.
  const workIndex =
    step.kind === "rest" ? Math.min(workTotal, completedWork + 1) : completedWork;

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-4 pt-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-3">
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <button
              type="button"
              aria-label="Quit workout"
              className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface"
            >
              <X className="size-5" aria-hidden />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="max-w-sm rounded-3xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Exit workout?</AlertDialogTitle>
              <AlertDialogDescription>Your progress will be lost.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-full">Cancel</AlertDialogCancel>
              <AlertDialogAction asChild className="rounded-full bg-gradient-primary font-bold">
                <Link to="/workouts/$workoutId" params={{ workoutId: workout.id }}>
                  Exit
                </Link>
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        <div
          className="flex h-1.5 min-w-0 flex-1 gap-1"
          role="progressbar"
          aria-label="Workout progress"
          aria-valuemin={0}
          aria-valuemax={steps.length}
          aria-valuenow={index}
        >
          {steps.map((s, i) => (
            <span
              key={i}
              className={cn(
                "h-full rounded-full",
                s.kind === "work" ? "flex-[3]" : "flex-1",
                i < index ? "bg-primary" : i === index ? "bg-primary/60" : "bg-muted",
              )}
            />
          ))}
        </div>
        <p className="shrink-0 text-xs font-bold text-muted-foreground">
          {workIndex}/{workTotal}
        </p>
        <button
          type="button"
          onClick={toggleMusic}
          aria-pressed={music}
          aria-label="Music"
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface",
            music && "border-transparent bg-gradient-primary text-primary-foreground",
          )}
        >
          <Music className="size-5" aria-hidden />
        </button>
        <audio
          ref={audio}
          src={workout.place === "gym" ? heavySet.url : powerDrive.url}
          loop
          preload="none"
        />
      </div>

      <div className="relative isolate mt-4 aspect-square max-h-[42dvh] w-full overflow-hidden rounded-[2rem] border border-border bg-card">
        {exercise.video ? (
          <video
            key={exercise.video}
            src={exercise.video}
            poster={exercise.image}
            aria-label={`${exercise.name} guidance video`}
            autoPlay
            muted
            loop
            playsInline
            className={cn(
              "absolute inset-0 -z-10 size-full object-cover transition-opacity",
              step.kind === "rest" && "opacity-40",
            )}
          />
        ) : (
          <img
            src={exercise.image}
            alt={exercise.name}
            width={720}
            height={720}
            className={cn(
              "absolute inset-0 -z-10 size-full object-cover transition-opacity",
              step.kind === "rest" && "opacity-40",
            )}
          />
        )}
        <div className="absolute inset-0 -z-10 bg-scrim" />
        <div className="flex h-full flex-col justify-end p-5">
          <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase">
            {step.kind === "rest" ? "Rest · up next" : step.label || "Go"}
          </p>
          <ExerciseName name={exercise.name} />
          <p className="mt-2 text-sm text-muted-foreground">{exercise.cue}</p>
        </div>
      </div>

      <div className="sticky bottom-0 z-10 flex flex-1 flex-col items-center justify-center bg-background py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="relative size-52">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90" aria-hidden>
            <circle
              cx="60"
              cy="60"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="7"
              className="stroke-muted"
            />
            <circle
              cx="60"
              cy="60"
              r={RING_RADIUS}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={RING_LENGTH}
              strokeDashoffset={RING_LENGTH * (1 - fraction)}
              className={cn(
                "transition-[stroke-dashoffset] duration-1000 ease-linear",
                step.kind === "rest" ? "stroke-ember" : "stroke-primary",
              )}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <p className="display text-7xl tabular-nums" aria-live="off" data-testid="counter">
              {timed ? Math.max(0, remaining) : step.kind === "work" ? step.reps : 0}
            </p>
            <p className="text-xs font-bold tracking-widest text-muted-foreground uppercase">
              {timed ? "seconds" : "reps"}
            </p>
          </div>
        </div>

      <div className="mt-4 grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
        <button
          type="button"
          onClick={() => goTo(Math.max(0, index - 1))}
          disabled={index === 0}
          aria-label="Previous"
          className="flex size-14 items-center justify-center rounded-full border border-border bg-surface disabled:opacity-40"
        >
          <SkipBack className="size-5" aria-hidden />
        </button>
        {timed ? (
          <button
            type="button"
            onClick={() => setRunning((value) => !value)}
            className="flex items-center justify-center gap-2 rounded-full bg-gradient-primary py-4 text-base font-extrabold text-primary-foreground shadow-glow"
          >
            {running ? (
              <Pause className="size-5 fill-current" aria-hidden />
            ) : (
              <Play className="size-5 fill-current" aria-hidden />
            )}
            {running ? "Pause" : "Resume"}
          </button>
        ) : (
          <button
            type="button"
            onClick={advance}
            className="flex items-center justify-center gap-2 rounded-full bg-gradient-primary py-4 text-base font-extrabold text-primary-foreground shadow-glow"
          >
            <Check className="size-5" aria-hidden />
            Done
          </button>
        )}
        <button
          type="button"
          onClick={advance}
          aria-label="Skip"
          className="flex h-14 items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-bold"
        >
          <SkipForward className="size-5" aria-hidden />
          Skip
        </button>
      </div>
      </div>
    </main>
  );
}


function ExerciseName({ name }: { name: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const fit = () => {
      // Keep the original 3rem size whenever the name already fits in two lines.
      element.style.fontSize = "";
      let size = parseFloat(window.getComputedStyle(element).fontSize);
      while (size > 28) {
        const lineHeight = parseFloat(window.getComputedStyle(element).lineHeight) || size * 0.92;
        if (element.scrollHeight <= lineHeight * 2 + 1) break;
        size -= 1;
        element.style.fontSize = `${size}px`;
      }
    };

    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [name]);

  return (
    <h1 ref={ref} className="display mt-1 break-words text-5xl">
      {name}
    </h1>
  );
}

function Finished({ session }: { session: Session }) {
  const { sessions } = usePulse();
  const streak = computeStreak(
    sessions.map((s) => s.dateKey),
    session.dateKey,
  );
  const minutes = Math.max(1, Math.round(session.seconds / 60));

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col justify-center px-4 py-10">
      <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-gradient-primary shadow-glow">
        <Check className="size-10 text-primary-foreground" aria-hidden />
      </div>
      <h1 className="display mt-6 text-center text-6xl">Workout complete</h1>
      <p role="status" className="mt-3 text-center text-xl font-extrabold text-primary">
        +{VOLTAGE_PER_WORKOUT} Voltage earned
      </p>
      <p className="mt-3 text-center text-sm text-muted-foreground">
        {session.name} is saved. Your progress is already up to date.
      </p>

      <dl className="mt-8 grid grid-cols-3 gap-3">
        {[
          { label: "Minutes", value: minutes },
          { label: "Moves", value: session.moves },
          { label: "Kcal est.", value: session.kcal },
        ].map((stat) => (
          <div key={stat.label} className="rounded-3xl border border-border bg-surface p-4">
            <dd className="display text-4xl text-primary">{stat.value}</dd>
            <dt className="mt-1 text-xs font-semibold text-muted-foreground">{stat.label}</dt>
          </div>
        ))}
      </dl>

      <p className="mt-4 flex items-center justify-center gap-2 rounded-3xl border border-border bg-surface p-4 font-bold">
        <Flame className="size-5 text-ember" aria-hidden />
        {streak} day streak
      </p>

      <div className="mt-8 grid gap-3">
        <Link
          to="/progress"
          className="flex items-center justify-center rounded-full bg-gradient-primary px-6 py-4 text-base font-extrabold text-primary-foreground"
        >
          See my progress
        </Link>
        <Link
          to="/"
          className="flex items-center justify-center gap-1 rounded-full border border-border px-6 py-4 text-sm font-bold"
        >
          <ChevronLeft className="size-4" aria-hidden />
          Back to today
        </Link>
      </div>
    </main>
  );
}
