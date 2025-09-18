import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { LanguageProvider, useLanguage } from "../LanguageContext";

// Test component that uses the language context
const TestComponent = () => {
  const { language, toggleLanguage, isIndonesian, isEnglish } = useLanguage();

  return (
    <div>
      <span data-testid="current-language">{language}</span>
      <span data-testid="is-indonesian">{isIndonesian.toString()}</span>
      <span data-testid="is-english">{isEnglish.toString()}</span>
      <button onClick={toggleLanguage} data-testid="toggle-button">
        Toggle Language
      </button>
    </div>
  );
};

describe("LanguageContext", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  test("provides default Indonesian language", () => {
    render(
      <LanguageProvider>
        <TestComponent />
      </LanguageProvider>
    );

    expect(screen.getByTestId("current-language")).toHaveTextContent("id");
    expect(screen.getByTestId("is-indonesian")).toHaveTextContent("true");
    expect(screen.getByTestId("is-english")).toHaveTextContent("false");
  });

  test("loads language from localStorage", () => {
    // Set language in localStorage before rendering
    localStorage.setItem("language", "en");

    render(
      <LanguageProvider>
        <TestComponent />
      </LanguageProvider>
    );

    expect(screen.getByTestId("current-language")).toHaveTextContent("en");
    expect(screen.getByTestId("is-indonesian")).toHaveTextContent("false");
    expect(screen.getByTestId("is-english")).toHaveTextContent("true");
  });

  test("toggles language correctly", () => {
    render(
      <LanguageProvider>
        <TestComponent />
      </LanguageProvider>
    );

    const toggleButton = screen.getByTestId("toggle-button");

    // Initially Indonesian
    expect(screen.getByTestId("current-language")).toHaveTextContent("id");

    // Toggle to English
    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId("current-language")).toHaveTextContent("en");
    expect(screen.getByTestId("is-english")).toHaveTextContent("true");
    expect(screen.getByTestId("is-indonesian")).toHaveTextContent("false");

    // Toggle back to Indonesian
    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId("current-language")).toHaveTextContent("id");
    expect(screen.getByTestId("is-indonesian")).toHaveTextContent("true");
    expect(screen.getByTestId("is-english")).toHaveTextContent("false");
  });

  test("saves language to localStorage when changed", () => {
    render(
      <LanguageProvider>
        <TestComponent />
      </LanguageProvider>
    );

    const toggleButton = screen.getByTestId("toggle-button");

    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(localStorage.getItem("language")).toBe("en");
  });

  test("throws error when used outside provider", () => {
    // Suppress console.error for this test
    const consoleSpy = jest.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow("useLanguage must be used within a LanguageProvider");

    consoleSpy.mockRestore();
  });

  test("persists language changes across re-renders", () => {
    const { rerender } = render(
      <LanguageProvider>
        <TestComponent />
      </LanguageProvider>
    );

    const toggleButton = screen.getByTestId("toggle-button");

    act(() => {
      fireEvent.click(toggleButton);
    });

    expect(screen.getByTestId("current-language")).toHaveTextContent("en");

    // Re-render the component
    rerender(
      <LanguageProvider>
        <TestComponent />
      </LanguageProvider>
    );

    expect(screen.getByTestId("current-language")).toHaveTextContent("en");
  });
});
