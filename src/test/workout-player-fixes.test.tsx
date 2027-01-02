import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReactNode } from "react";

import { WorkoutPlayer } from "@/components/WorkoutPlayer";
import { WORKOUTS } from "@/lib/exercises";
import { buildSteps } from "@/lib/training";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a>{children}</a>,
}));
vi.mock("@/lib/store", () => ({
  addSession: vi.fn(),
  usePulse: () => ({ sessions: [] }),
}));

describe("Workout player targeted fixes", () => {
  it("shows the upcoming exercise number on the rest screen after Skip", () => {
    const workout = WORKOUTS[0];
    if (!workout) throw new Error("A workout fixture is required");
    render(<WorkoutPlayer workout={workout} />);

    expect(screen.getByText("1/10", { exact: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /^Skip$/ }));

    expect(screen.getByText("Rest · up next", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("2/10", { exact: true })).toBeInTheDocument();
  });

  it("keeps the counter correct when a counted exercise advances normally", () => {
    const workout = WORKOUTS.find((item) => item.id === "iron-foundations");
    if (!workout) throw new Error("A counted workout fixture is required");
    render(<WorkoutPlayer workout={workout} />);

    fireEvent.click(screen.getByRole("button", { name: /^Done$/ }));

    expect(screen.getByText("Rest · up next", { exact: true })).toBeInTheDocument();
    expect(screen.getByText("2/9", { exact: true })).toBeInTheDocument();
  });

  it("asks before exiting and Cancel preserves the current workout state", () => {
    const workout = WORKOUTS[0];
    if (!workout) throw new Error("A workout fixture is required");
    render(<WorkoutPlayer workout={workout} />);
    const counter = screen.getByTestId("counter");
    const before = counter.textContent;

    fireEvent.click(screen.getByRole("button", { name: /^Quit workout$/ }));
    expect(screen.getByRole("alertdialog")).toBeVisible();
    expect(screen.getByText("Your progress will be lost.", { exact: true })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: /^Cancel$/ }));

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(counter.textContent).toBe(before);
    expect(screen.getByText("1/10", { exact: true })).toBeInTheDocument();
  });

  it("finishes on the last Skip without showing an impossible counter", () => {
    const workout = WORKOUTS[0];
    if (!workout) throw new Error("A workout fixture is required");
    render(<WorkoutPlayer workout={workout} />);

    for (const _step of buildSteps(workout)) {
      fireEvent.click(screen.getByRole("button", { name: /^Skip$/ }));
    }

    expect(screen.queryByText("11/10", { exact: true })).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("+20 Voltage earned");
  });
});
