import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ThemeProvider, useTheme } from "../ThemeContext";

// Test component that uses the theme context
const TestComponent = () => {
  const { theme, toggleTheme, isDark, isLight } = useTheme();

  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <span data-testid="is-dark">{isDark.toString()}</span>
      <span data-testid="is-light">{isLight.toString()}</span>
      <button onClick={toggleTheme} data-testid="toggle-button">
        Toggle Theme
      </button>
    </div>
  );
};

describe("ThemeContext", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
    // Reset documentElement data-theme attribute
    document.documentElement.removeAttribute("data-theme");
  });

  test("provides default light theme", () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId("current-theme")).toHaveTextContent("light");
    expect(screen.getByTestId("is-light")).toHaveTextContent("true");
    expect(screen.getByTestId("is-dark")).toHaveTextContent("false");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
  });

  test("loads theme from localStorage", () => {
    // Set theme in localStorage before rendering
    localStorage.setItem("theme", "dark");

    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");
    expect(screen.getByTestId("is-dark")).toHaveTextContent("true");
    expect(screen.getByTestId("is-light")).toHaveTextContent("false");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  test("toggles theme correctly", () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const toggleButton = screen.getByTestId("toggle-button");

    // Initially light
    expect(screen.getByTestId("current-theme")).toHaveTextContent("light");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");

    // Toggle to dark
    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");
    expect(screen.getByTestId("is-dark")).toHaveTextContent("true");
    expect(screen.getByTestId("is-light")).toHaveTextContent("false");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");

    // Toggle back to light
    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId("current-theme")).toHaveTextContent("light");
    expect(screen.getByTestId("is-light")).toHaveTextContent("true");
    expect(screen.getByTestId("is-dark")).toHaveTextContent("false");
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
  });

  test("saves theme to localStorage when changed", () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const toggleButton = screen.getByTestId("toggle-button");

    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(localStorage.getItem("theme")).toBe("dark");
  });

  test("throws error when used outside provider", () => {
    // Suppress console.error for this test
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow("useTheme must be used within a ThemeProvider");

    consoleSpy.mockRestore();
  });

  test("persists theme changes across re-renders", () => {
    const { rerender } = render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    const toggleButton = screen.getByTestId("toggle-button");

    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");

    // Re-render the component
    rerender(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(screen.getByTestId("current-theme")).toHaveTextContent("dark");
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  test("applies theme to document element", () => {
    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    expect(document.documentElement).toHaveAttribute("data-theme", "light");

    const toggleButton = screen.getByTestId("toggle-button");

    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  test("handles invalid theme in localStorage gracefully", () => {
    // Set invalid theme in localStorage
    localStorage.setItem("theme", "invalid");

    render(
      <ThemeProvider>
        <TestComponent />
      </ThemeProvider>
    );

    // Should use the invalid theme as-is (ThemeContext doesn't validate)
    expect(screen.getByTestId("current-theme")).toHaveTextContent("invalid");
    expect(document.documentElement).toHaveAttribute("data-theme", "invalid");
  });
});
