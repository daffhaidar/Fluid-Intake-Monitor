import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { LanguageProvider } from "../../contexts/LanguageContext";
import { ThemeProvider } from "../../contexts/ThemeContext";
import FluidIntakeForm from "../FluidIntakeForm";
import ResultDisplay from "../ResultDisplay";

// Mock the API
jest.mock("../../services/api", () => ({
  fluidIntakeAPI: {
    submitIntake: jest.fn(),
  },
}));

const TestWrapper = ({ children }) => (
  <ThemeProvider>
    <LanguageProvider>{children}</LanguageProvider>
  </ThemeProvider>
);

// Integration test component that includes form and result display
const FormWithResults = () => {
  const [result, setResult] = React.useState(null);
  const [isVisible, setIsVisible] = React.useState(false);

  const handleSubmitSuccess = (data) => {
    // Simulate business logic result
    const mockResult = {
      status: data.actual_amount < data.target_amount ? "kurang" : data.actual_amount === data.target_amount ? "sama" : "lebih",
      message: "Test message",
      percentage: (data.actual_amount / data.target_amount) * 100,
      target_amount: data.target_amount,
      actual_amount: data.actual_amount,
    };
    setResult(mockResult);
    setIsVisible(true);
  };

  const handleSubmitError = (error) => {
    console.error("Form submission error:", error);
  };

  return (
    <div>
      <FluidIntakeForm onSubmitSuccess={handleSubmitSuccess} onSubmitError={handleSubmitError} />
      <ResultDisplay result={result} isVisible={isVisible} />
    </div>
  );
};

describe("Form Integration Tests", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test("complete form submission and result display flow", async () => {
    const user = userEvent.setup();
    const { fluidIntakeAPI } = require("../../services/api");

    const mockResponse = {
      data: {
        id: 1,
        target_amount: 2,
        actual_amount: 1.5,
      },
    };

    fluidIntakeAPI.submitIntake.mockResolvedValueOnce(mockResponse);

    render(
      <TestWrapper>
        <FormWithResults />
      </TestWrapper>
    );

    // Fill out the form
    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "2");
    await user.type(actualInput, "1.5");
    await user.click(submitButton);

    // Wait for API call and result display
    await waitFor(() => {
      expect(fluidIntakeAPI.submitIntake).toHaveBeenCalledWith({
        target_amount: 2,
        actual_amount: 1.5,
      });
    });

    // Check that result is displayed
    await waitFor(() => {
      expect(screen.getByText("Asupan Kurang")).toBeInTheDocument();
    });
  });

  test("form validation prevents submission with invalid data", async () => {
    const user = userEvent.setup();
    const { fluidIntakeAPI } = require("../../services/api");

    render(
      <TestWrapper>
        <FormWithResults />
      </TestWrapper>
    );

    const submitButton = screen.getByRole("button", { name: /cek asupan/i });
    await user.click(submitButton);

    // Should show validation errors and not call API
    expect(screen.getAllByText(/field ini wajib diisi/i)).toHaveLength(2);
    expect(fluidIntakeAPI.submitIntake).not.toHaveBeenCalled();
  });

  test("form handles API errors gracefully", async () => {
    const user = userEvent.setup();
    const { fluidIntakeAPI } = require("../../services/api");

    const networkError = new Error("Network error");
    networkError.userMessage = "Network connection failed";
    fluidIntakeAPI.submitIntake.mockRejectedValueOnce(networkError);

    render(
      <TestWrapper>
        <FormWithResults />
      </TestWrapper>
    );

    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "2");
    await user.type(actualInput, "1.5");
    await user.click(submitButton);

    // Should handle error without crashing
    await waitFor(() => {
      expect(fluidIntakeAPI.submitIntake).toHaveBeenCalled();
    });
  });

  test("form works in English language", async () => {
    const user = userEvent.setup();
    const { fluidIntakeAPI } = require("../../services/api");

    // Set language to English
    localStorage.setItem("language", "en");

    const mockResponse = {
      data: {
        id: 1,
        target_amount: 2,
        actual_amount: 2,
      },
    };

    fluidIntakeAPI.submitIntake.mockResolvedValueOnce(mockResponse);

    render(
      <TestWrapper>
        <FormWithResults />
      </TestWrapper>
    );

    // Check English labels
    expect(screen.getByLabelText(/target intake/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/actual intake/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /check intake/i })).toBeInTheDocument();

    // Fill and submit form
    const targetInput = screen.getByLabelText(/target intake/i);
    const actualInput = screen.getByLabelText(/actual intake/i);
    const submitButton = screen.getByRole("button", { name: /check intake/i });

    await user.type(targetInput, "2");
    await user.type(actualInput, "2");
    await user.click(submitButton);

    // Wait for result
    await waitFor(() => {
      expect(screen.getByText("Target Achieved")).toBeInTheDocument();
    });
  });

  test("form clears after successful submission", async () => {
    const user = userEvent.setup();
    const { fluidIntakeAPI } = require("../../services/api");

    const mockResponse = {
      data: {
        id: 1,
        target_amount: 2,
        actual_amount: 1.5,
      },
    };

    fluidIntakeAPI.submitIntake.mockResolvedValueOnce(mockResponse);

    render(
      <TestWrapper>
        <FormWithResults />
      </TestWrapper>
    );

    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "2");
    await user.type(actualInput, "1.5");
    await user.click(submitButton);

    // Wait for submission to complete and form to clear
    await waitFor(() => {
      expect(fluidIntakeAPI.submitIntake).toHaveBeenCalled();
    });

    // Wait for form to be cleared
    await waitFor(() => {
      expect(targetInput.value).toBe("");
      expect(actualInput.value).toBe("");
    });
  });

  test("loading state is shown during submission", async () => {
    const user = userEvent.setup();
    const { fluidIntakeAPI } = require("../../services/api");

    // Create a promise that we can control
    let resolvePromise;
    const mockPromise = new Promise((resolve) => {
      resolvePromise = resolve;
    });

    fluidIntakeAPI.submitIntake.mockReturnValueOnce(mockPromise);

    render(
      <TestWrapper>
        <FormWithResults />
      </TestWrapper>
    );

    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "2");
    await user.type(actualInput, "1.5");
    await user.click(submitButton);

    // Should show loading state
    expect(screen.getByText(/memproses/i)).toBeInTheDocument();
    expect(submitButton).toBeDisabled();

    // Resolve the promise
    resolvePromise({
      data: {
        id: 1,
        target_amount: 2,
        actual_amount: 1.5,
      },
    });

    // Wait for loading to finish
    await waitFor(() => {
      expect(screen.queryByText(/memproses/i)).not.toBeInTheDocument();
    });
  });
});
