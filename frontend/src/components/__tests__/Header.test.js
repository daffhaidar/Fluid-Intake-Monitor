import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { LanguageProvider } from "../../contexts/LanguageContext";
import { ThemeProvider } from "../../contexts/ThemeContext";
import Header from "../Header";

const TestWrapper = ({ children }) => (
  <ThemeProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </ThemeProvider>
);

describe("Header Component", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders app title in Indonesian by default", () => {
    render(
      <TestWrapper>
        <Header />
      </TestWrapper>
    );

    expect(screen.getByText("Monitor Asupan Cairan")).toBeInTheDocument();
  });

  test("renders app title in English when language is set", () => {
    localStorage.setItem("language", "en");

    render(
      <TestWrapper>
        <Header />
      </TestWrapper>
    );

    expect(screen.getByText("Fluid Intake Monitor")).toBeInTheDocument();
  });

  test("renders language toggle component", () => {
    render(
      <TestWrapper>
        <Header />
      </TestWrapper>
    );

    const languageToggle = screen.getByRole("switch", { name: /ganti ke bahasa inggris/i });
    expect(languageToggle).toBeInTheDocument();
  });

  test("renders theme toggle component", () => {
    render(
      <TestWrapper>
        <Header />
      </TestWrapper>
    );

    const themeToggle = screen.getByRole("switch", { name: /switch to dark mode/i });
    expect(themeToggle).toBeInTheDocument();
  });

  test("has proper header structure", () => {
    render(
      <TestWrapper>
        <Header />
      </TestWrapper>
    );

    const header = document.querySelector("header");
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass("header");

    const headerContent = document.querySelector(".header-content");
    expect(headerContent).toBeInTheDocument();

    const headerLeft = document.querySelector(".header-left");
    expect(headerLeft).toBeInTheDocument();

    const headerRight = document.querySelector(".header-right");
    expect(headerRight).toBeInTheDocument();

    const title = document.querySelector(".app-title");
    expect(title).toBeInTheDocument();
  });

  test("applies correct CSS classes", () => {
    render(
      <TestWrapper>
        <Header />
      </TestWrapper>
    );

    const header = document.querySelector("header");
    expect(header).toHaveClass("header");
  });
});
