import { Dumbbell, Home } from "lucide-react";

import type { Place } from "@/lib/exercises";
import { cn } from "@/lib/utils";

const OPTIONS: { place: Place; label: string; icon: typeof Home }[] = [
  { place: "home", label: "Home", icon: Home },
  { place: "gym", label: "Gym", icon: Dumbbell },
];

export function PlaceToggle({
  value,
  onChange,
}: {
  value: Place;
  onChange: (place: Place) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Where are you training?"
      className="grid grid-cols-2 gap-1 rounded-full border border-border bg-surface p-1"
    >
      {OPTIONS.map(({ place, label, icon: Icon }) => (
        <button
          key={place}
          type="button"
          aria-pressed={value === place}
          onClick={() => onChange(place)}
          className={cn(
            "flex items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition-colors",
            value === place
              ? "bg-gradient-primary text-primary-foreground shadow-glow"
              : "text-muted-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden />
          {label}
        </button>
      ))}
    </div>
  );
}
