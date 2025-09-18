import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import { LanguageProvider } from "../../contexts/LanguageContext";
import FluidIntakeForm from "../FluidIntakeForm";
import { fluidIntakeAPI } from "../../services/api";

// Mock the API
jest.mock("../../services/api", () => ({
  fluidIntakeAPI: {
    submitIntake: jest.fn(),
  },
}));

const renderWithLanguageProvider = (language = "id") => {
  // Mock localStorage
  const mockLocalStorage = {
    getItem: jest.fn(() => language),
    setItem: jest.fn(),
  };
  Object.defineProperty(window, "localStorage", {
    value: mockLocalStorage,
  });

  const mockOnSubmitSuccess = jest.fn();
  const mockOnSubmitError = jest.fn();

  return {
    ...render(
      <LanguageProvider>
        <FluidIntakeForm onSubmitSuccess={mockOnSubmitSuccess} onSubmitError={mockOnSubmitError} />
      </LanguageProvider>
    ),
    mockOnSubmitSuccess,
    mockOnSubmitError,
  };
};

describe("FluidIntakeForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("renders form fields", () => {
    renderWithLanguageProvider();

    expect(screen.getByLabelText(/target asupan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/asupan aktual/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cek asupan/i })).toBeInTheDocument();
  });

  test("shows validation errors for empty fields", async () => {
    const user = userEvent.setup();
    renderWithLanguageProvider();

    const submitButton = screen.getByRole("button", { name: /cek asupan/i });
    await user.click(submitButton);

    expect(screen.getAllByText(/field ini wajib diisi/i)).toHaveLength(2);
  });

  test("shows validation error for negative target amount", async () => {
    const user = userEvent.setup();
    renderWithLanguageProvider();

    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "50");
    await user.type(actualInput, "100");
    await user.click(submitButton);

    expect(screen.getByText(/nilai harus minimal 100 mL/i)).toBeInTheDocument();
  });

  test("shows validation error for negative actual amount", async () => {
    const user = userEvent.setup();
    renderWithLanguageProvider();

    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "2000");
    await user.type(actualInput, "-100");
    await user.click(submitButton);

    expect(screen.getByText(/nilai tidak boleh negatif/i)).toBeInTheDocument();
  });

  test("submits form with valid data", async () => {
    const user = userEvent.setup();
    const { mockOnSubmitSuccess } = renderWithLanguageProvider();

    const mockResponse = { data: { id: 1, target_amount: 2000, actual_amount: 1500 } };
    fluidIntakeAPI.submitIntake.mockResolvedValueOnce(mockResponse);

    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "2000");
    await user.type(actualInput, "1500");
    await user.click(submitButton);

    await waitFor(() => {
      expect(fluidIntakeAPI.submitIntake).toHaveBeenCalledWith({
        target_amount: 2000,
        actual_amount: 1500,
      });
      expect(mockOnSubmitSuccess).toHaveBeenCalledWith(mockResponse.data);
    });
  });

  test("handles API error", async () => {
    const user = userEvent.setup();
    const { mockOnSubmitError } = renderWithLanguageProvider();

    const networkError = new Error("Network error");
    networkError.userMessage = "Network error occurred";
    fluidIntakeAPI.submitIntake.mockRejectedValueOnce(networkError);

    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "2000");
    await user.type(actualInput, "1500");
    await user.click(submitButton);

    await waitFor(() => {
      expect(mockOnSubmitError).toHaveBeenCalledWith("Network error occurred");
    });
  });
});
