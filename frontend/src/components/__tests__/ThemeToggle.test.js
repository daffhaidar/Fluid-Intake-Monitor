import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider } from "../../contexts/ThemeContext";
import ThemeToggle from "../ThemeToggle";

const renderWithThemeProvider = (initialTheme = "light") => {
  // Mock localStorage
  const mockLocalStorage = {
    getItem: jest.fn(() => initialTheme),
    setItem: jest.fn(),
  };
  Object.defineProperty(window, "localStorage", {
    value: mockLocalStorage,
  });

  return render(
    <ThemeProvider>
      <ThemeToggle />
    </ThemeProvider>
  );
};

describe("ThemeToggle", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders theme toggle button", () => {
    renderWithThemeProvider();
    const button = screen.getByRole("switch");
    expect(button).toBeInTheDocument();
    expect(button).toHaveAttribute("aria-label", "Switch to dark mode");
    expect(button).toHaveAttribute("aria-checked", "false");
  });

  test("shows sun icon in light mode", () => {
    renderWithThemeProvider("light");
    const button = screen.getByRole("switch");
    const svg = button.querySelector("svg");
    expect(svg).toBeInTheDocument();
    expect(svg).toHaveAttribute("aria-label", "Sun icon");
    // Check for sun icon path
    expect(svg.querySelector("circle")).toBeInTheDocument();
  });

  test("shows moon icon in dark mode", () => {
    renderWithThemeProvider("dark");
    const button = screen.getByRole("switch");
    expect(button).toHaveAttribute("aria-label", "Switch to light mode");
    expect(button).toHaveAttribute("aria-checked", "true");
    const svg = button.querySelector("svg");
    expect(svg).toHaveAttribute("aria-label", "Moon icon");
  });

  test("toggles theme when clicked", () => {
    renderWithThemeProvider("light");
    const button = screen.getByRole("switch");

    fireEvent.click(button);

    expect(button).toHaveAttribute("aria-label", "Switch to light mode");
    expect(button).toHaveAttribute("aria-checked", "true");
  });
});
