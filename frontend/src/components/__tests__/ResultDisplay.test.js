import React from "react";
import { render, screen } from "@testing-library/react";
import { LanguageProvider } from "../../contexts/LanguageContext";
import { ThemeProvider } from "../../contexts/ThemeContext";
import ResultDisplay from "../ResultDisplay";

// Mock component wrapper with providers
const TestWrapper = ({ children }) => (
  <ThemeProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </ThemeProvider>
);

describe("ResultDisplay Component", () => {
  const mockResultKurang = {
    status: "kurang",
    message: "Asupan cairan Anda masih kurang dari target. Perbanyak minum air!",
    percentage: 75.0,
    target_amount: 2000.0,
    actual_amount: 1500.0,
  };

  const mockResultSama = {
    status: "sama",
    message: "Selamat! Asupan cairan Anda sudah sesuai target.",
    percentage: 100.0,
    target_amount: 2000.0,
    actual_amount: 2000.0,
  };

  const mockResultLebih = {
    status: "lebih",
    message: "Asupan cairan Anda melebihi target. Tetap jaga keseimbangan!",
    percentage: 125.0,
    target_amount: 2000.0,
    actual_amount: 2500.0,
  };

  test("renders nothing when not visible", () => {
    const { container } = render(
      <TestWrapper>
        <ResultDisplay result={mockResultSama} isVisible={false} />
      </TestWrapper>
    );
    expect(container.firstChild).toBeNull();
  });

  test("renders nothing when no result provided", () => {
    const { container } = render(
      <TestWrapper>
        <ResultDisplay result={null} isVisible={true} />
      </TestWrapper>
    );
    expect(container.firstChild).toBeNull();
  });

  test("renders insufficient intake result correctly", () => {
    render(
      <TestWrapper>
        <ResultDisplay result={mockResultKurang} isVisible={true} />
      </TestWrapper>
    );

    // Check for status message
    expect(screen.getByText("Asupan Kurang")).toBeInTheDocument();

    // Check for feedback message
    expect(screen.getByText(mockResultKurang.message)).toBeInTheDocument();

    // Check for actual value (should be unique)
    expect(screen.getByText("1500mL")).toBeInTheDocument();
  });

  test("renders perfect intake result correctly", () => {
    render(
      <TestWrapper>
        <ResultDisplay result={mockResultSama} isVisible={true} />
      </TestWrapper>
    );

    // Check for status message
    expect(screen.getByText("Target Tercapai")).toBeInTheDocument();

    // Check for feedback message
    expect(screen.getByText(mockResultSama.message)).toBeInTheDocument();
  });

  test("renders excessive intake result correctly", () => {
    render(
      <TestWrapper>
        <ResultDisplay result={mockResultLebih} isVisible={true} />
      </TestWrapper>
    );

    // Check for status message
    expect(screen.getByText("Asupan Berlebih")).toBeInTheDocument();

    // Check for feedback message
    expect(screen.getByText(mockResultLebih.message)).toBeInTheDocument();
  });

  test("displays correct visual indicators for different statuses", () => {
    const { rerender } = render(
      <TestWrapper>
        <ResultDisplay result={mockResultKurang} isVisible={true} />
      </TestWrapper>
    );

    // Check warning class for insufficient intake
    expect(document.querySelector(".result-card.warning")).toBeInTheDocument();

    // Test success status
    rerender(
      <TestWrapper>
        <ResultDisplay result={mockResultSama} isVisible={true} />
      </TestWrapper>
    );
    expect(document.querySelector(".result-card.success")).toBeInTheDocument();

    // Test danger status for excessive intake
    rerender(
      <TestWrapper>
        <ResultDisplay result={mockResultLebih} isVisible={true} />
      </TestWrapper>
    );
    expect(document.querySelector(".result-card.danger")).toBeInTheDocument();
  });

  test("shows progress bar with correct styling", () => {
    render(
      <TestWrapper>
        <ResultDisplay result={mockResultKurang} isVisible={true} />
      </TestWrapper>
    );

    const progressFill = document.querySelector(".progress-fill");
    expect(progressFill).toBeInTheDocument();

    // Progress bar should have transition animation
    expect(progressFill).toHaveStyle("transition: width 1.5s cubic-bezier(0.4, 0, 0.2, 1)");
  });

  test("shows overflow indicator for excessive intake", () => {
    render(
      <TestWrapper>
        <ResultDisplay result={mockResultLebih} isVisible={true} />
      </TestWrapper>
    );

    // Should show overflow label in progress section (this shows immediately based on percentage > 100)
    const overflowLabel = document.querySelector(".overflow-label");
    expect(overflowLabel).toBeInTheDocument();
    expect(overflowLabel).toHaveTextContent("2500mL");

    // The progress bar should exist
    const progressBar = document.querySelector(".progress-bar");
    expect(progressBar).toBeInTheDocument();
  });

  test("displays status indicator bar", () => {
    render(
      <TestWrapper>
        <ResultDisplay result={mockResultSama} isVisible={true} />
      </TestWrapper>
    );

    const statusIndicator = document.querySelector(".status-indicator");
    expect(statusIndicator).toBeInTheDocument();

    const indicatorDot = document.querySelector(".indicator-dot");
    expect(indicatorDot).toBeInTheDocument();
  });

  test("shows result details section", () => {
    render(
      <TestWrapper>
        <ResultDisplay result={mockResultKurang} isVisible={true} />
      </TestWrapper>
    );

    // Check for detail labels
    expect(screen.getByText("Target:")).toBeInTheDocument();
    expect(screen.getByText("Aktual:")).toBeInTheDocument();
    expect(screen.getByText("Selisih:")).toBeInTheDocument();
  });
});
