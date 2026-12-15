import { useSyncExternalStore } from "react";
import { useHydrated } from "@tanstack/react-router";
import { z } from "zod";

import type { Place } from "./exercises";
import { dateKey } from "./training";

// Pulse works without internet, so progress lives on the device, not on a server.
const STORAGE_KEY = "pulse.v1";

const sessionSchema = z.object({
  id: z.string(),
  workoutId: z.string(),
  name: z.string(),
  dateKey: z.string(),
  finishedAt: z.number(),
  seconds: z.number(),
  moves: z.number(),
  kcal: z.number(),
});
const stateSchema = z.object({
  place: z.enum(["home", "gym"]),
  sessions: z.array(sessionSchema),
});

export type Session = z.infer<typeof sessionSchema>;
export type PulseState = z.infer<typeof stateSchema>;

const EMPTY: PulseState = { place: "home", sessions: [] };

let cache: PulseState | null = null;
const listeners = new Set<() => void>();

function read(): PulseState {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? stateSchema.safeParse(JSON.parse(raw)) : null;
    cache = parsed?.success ? parsed.data : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: PulseState) {
  cache = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage full or blocked: keep working from memory.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function usePulse(): PulseState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function setPlace(place: Place) {
  write({ ...read(), place });
}

export function addSession(session: Session) {
  const state = read();
  write({ ...state, sessions: [session, ...state.sessions] });
}

/** Today's local date, or null until the page runs on the visitor's device. */
export function useToday(): string | null {
  const hydrated = useHydrated();
  return hydrated ? dateKey(new Date()) : null;
}
