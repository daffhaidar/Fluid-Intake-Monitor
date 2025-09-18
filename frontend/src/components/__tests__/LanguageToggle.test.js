import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { LanguageProvider } from "../../contexts/LanguageContext";
import LanguageToggle from "../LanguageToggle";

describe("LanguageToggle", () => {
  beforeEach(() => {
    // Clear localStorage before each test
    localStorage.clear();
  });

  test("renders with Indonesian as default", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const button = screen.getByRole("switch");
    expect(button).toHaveAttribute("aria-label", "Ganti ke bahasa Inggris");

    const idOption = screen.getByText("ID");
    const enOption = screen.getByText("EN");

    expect(idOption).toHaveClass("active");
    expect(enOption).not.toHaveClass("active");
  });

  test("renders with English when set", () => {
    // Set language in localStorage before rendering
    localStorage.setItem("language", "en");

    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const button = screen.getByRole("switch");
    expect(button).toHaveAttribute("aria-label", "Switch to Indonesian");

    const idOption = screen.getByText("ID");
    const enOption = screen.getByText("EN");

    expect(enOption).toHaveClass("active");
    expect(idOption).not.toHaveClass("active");
  });

  test("toggles language when clicked", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const button = screen.getByRole("switch");

    // Initially Indonesian
    expect(screen.getByText("ID")).toHaveClass("active");
    expect(button).toHaveAttribute("aria-label", "Ganti ke bahasa Inggris");

    // Click to switch to English
    act(() => {
      fireEvent.click(button);
    });

    expect(screen.getByText("EN")).toHaveClass("active");
    expect(screen.getByText("ID")).not.toHaveClass("active");
    expect(button).toHaveAttribute("aria-label", "Switch to Indonesian");
  });

  test("saves language preference to localStorage", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const button = screen.getByRole("switch");

    act(() => {
      fireEvent.click(button);
    });

    expect(localStorage.getItem("language")).toBe("en");
  });

  test("slider thumb moves when language changes", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const sliderThumb = document.querySelector(".slider-thumb");
    expect(sliderThumb).not.toHaveClass("slide-right");

    const button = screen.getByRole("switch");

    act(() => {
      fireEvent.click(button);
    });

    expect(sliderThumb).toHaveClass("slide-right");
  });

  test("has proper accessibility attributes", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const button = screen.getByRole("switch");
    expect(button).toHaveAttribute("aria-label");
    expect(button).toHaveAttribute("aria-checked");
    expect(button).toHaveClass("language-toggle");
  });

  test("toggles back and forth correctly", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const button = screen.getByRole("switch");

    // Start with Indonesian
    expect(screen.getByText("ID")).toHaveClass("active");

    // Switch to English
    act(() => {
      fireEvent.click(button);
    });
    expect(screen.getByText("EN")).toHaveClass("active");

    // Switch back to Indonesian
    act(() => {
      fireEvent.click(button);
    });
    expect(screen.getByText("ID")).toHaveClass("active");
  });
});
