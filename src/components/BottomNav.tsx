import { Link } from "@tanstack/react-router";
import { BarChart3, Dumbbell, Flame } from "lucide-react";

const itemClass =
  "flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-xs font-semibold text-muted-foreground transition-colors";
const activeClass = "bg-primary/15 text-primary";

export function BottomNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto flex max-w-md gap-1 rounded-3xl border border-border bg-surface/90 p-1.5 backdrop-blur-xl">
        <Link
          to="/"
          className={itemClass}
          activeProps={{ className: activeClass }}
          activeOptions={{ exact: true }}
        >
          <Flame className="size-5" aria-hidden />
          Today
        </Link>
        <Link to="/exercises" className={itemClass} activeProps={{ className: activeClass }}>
          <Dumbbell className="size-5" aria-hidden />
          Exercises
        </Link>
        <Link to="/progress" className={itemClass} activeProps={{ className: activeClass }}>
          <BarChart3 className="size-5" aria-hidden />
          Progress
        </Link>
      </div>
    </nav>
  );
}
