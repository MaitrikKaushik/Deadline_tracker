import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, test, vi } from "vitest";
import LandingPage from "./LandingPage";

describe("Deadline Tracker landing page", () => {
  test("renders a live clock with all six time fields and year progress", () => {
    render(
      <LandingPage
        theme="light"
        onToggleTheme={vi.fn()}
        onShowDeadlines={vi.fn()}
      />
    );

    expect(screen.getByRole("heading", { name: "DEADLINE TRACKER" })).toBeTruthy();
    for (const label of ["HOUR", "MINUTE", "SECOND", "DAY", "DATE", "YEAR"]) {
      expect(screen.getByText(label)).toBeTruthy();
    }
    expect(screen.getByRole("progressbar", { name: "Percentage of the current year remaining" })).toBeTruthy();
    expect(screen.getByRole("button", { name: /show my deadlines/i })).toBeTruthy();
  });

  test("the deadlines call to action requests the existing login flow", () => {
    const onShowDeadlines = vi.fn();
    render(
      <LandingPage
        theme="light"
        onToggleTheme={vi.fn()}
        onShowDeadlines={onShowDeadlines}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: /show my deadlines/i }));
    expect(onShowDeadlines).toHaveBeenCalledOnce();
  });

  test("the theme control toggles through its callback", () => {
    const onToggleTheme = vi.fn();
    render(
      <LandingPage
        theme="light"
        onToggleTheme={onToggleTheme}
        onShowDeadlines={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Switch to dark mode" }));
    expect(onToggleTheme).toHaveBeenCalledOnce();
  });
});
