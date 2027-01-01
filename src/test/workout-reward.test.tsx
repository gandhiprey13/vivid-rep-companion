import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { WorkoutPlayer } from "@/components/WorkoutPlayer";
import { WORKOUTS } from "@/lib/exercises";
import { addSession } from "@/lib/store";
import { buildSteps } from "@/lib/training";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/lib/store", () => ({
  addSession: vi.fn(),
  usePulse: () => ({ sessions: [] }),
}));

describe("Workout completion reward", () => {
  it("awards exactly 20 Voltage only once the workout is complete", () => {
    const workout = WORKOUTS[0];
    if (!workout) throw new Error("A workout fixture is required");
    render(<WorkoutPlayer workout={workout} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    for (const _step of buildSteps(workout)) {
      fireEvent.click(screen.getByRole("button", { name: /^Skip$/ }));
    }

    expect(addSession).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("+20 Voltage earned");
  });
});