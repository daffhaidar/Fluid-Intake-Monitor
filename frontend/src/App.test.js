import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom";
import App from "./App";

// Mock the API
jest.mock("./services/api", () => ({
  fluidIntakeAPI: {
    submitIntake: jest.fn(),
  },
  businessLogicAPI: {
    compareIntake: jest.fn(),
  },
}));

describe("App Integration Tests", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test("renders app title", () => {
    render(<App />);
    const titleElement = screen.getByText(/Monitor Asupan Cairan/i);
    expect(titleElement).toBeInTheDocument();
  });

  test("renders language toggle", () => {
    render(<App />);
    const languageToggle = screen.getByLabelText(/Switch to English/i);
    expect(languageToggle).toBeInTheDocument();
  });

  test("renders theme toggle", () => {
    render(<App />);
    const themeToggle = screen.getByLabelText(/Switch to dark mode/i);
    expect(themeToggle).toBeInTheDocument();
  });

  test("renders fluid intake form", () => {
    render(<App />);

    expect(screen.getByLabelText(/target asupan/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/asupan aktual/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /cek asupan/i })).toBeInTheDocument();
  });

  test("language toggle changes app language", async () => {
    const user = userEvent.setup();
    render(<App />);

    // Initially in Indonesian
    expect(screen.getByText("Monitor Asupan Cairan")).toBeInTheDocument();
    expect(screen.getByLabelText(/target asupan/i)).toBeInTheDocument();

    // Toggle to English
    const languageToggle = screen.getByLabelText(/Switch to English/i);
    await user.click(languageToggle);

    // Should now be in English
    expect(screen.getByText("Fluid Intake Monitor")).toBeInTheDocument();
    expect(screen.getByLabelText(/target intake/i)).toBeInTheDocument();
  });

  test("theme toggle changes app theme", async () => {
    const user = userEvent.setup();
    render(<App />);

    const documentElement = document.documentElement;

    // Initially light theme
    expect(documentElement).toHaveAttribute("data-theme", "light");

    // Toggle to dark theme
    const themeToggle = screen.getByLabelText(/Switch to dark mode/i);
    await user.click(themeToggle);

    // Should now be dark theme
    expect(documentElement).toHaveAttribute("data-theme", "dark");
  });

  test("form submission shows result display", async () => {
    const user = userEvent.setup();
    const { fluidIntakeAPI, businessLogicAPI } = require("./services/api");

    const mockFormResponse = {
      data: {
        id: 1,
        target_amount: 2,
        actual_amount: 1.5,
      },
    };

    const mockComparisonResponse = {
      data: {
        status: "kurang",
        message: "Asupan cairan Anda masih kurang dari target.",
        percentage: 75,
        target_amount: 2,
        actual_amount: 1.5,
      },
    };

    fluidIntakeAPI.submitIntake.mockResolvedValueOnce(mockFormResponse);
    businessLogicAPI.compareIntake.mockResolvedValueOnce(mockComparisonResponse);

    render(<App />);

    const targetInput = screen.getByLabelText(/target asupan/i);
    const actualInput = screen.getByLabelText(/asupan aktual/i);
    const submitButton = screen.getByRole("button", { name: /cek asupan/i });

    await user.type(targetInput, "2");
    await user.type(actualInput, "1.5");
    await user.click(submitButton);

    // Wait for result to appear
    await waitFor(() => {
      expect(screen.getByText("Asupan Kurang")).toBeInTheDocument();
    });
  });

  test("persists language preference", () => {
    // Set language in localStorage
    localStorage.setItem("language", "en");

    render(<App />);

    // Should render in English
    expect(screen.getByText("Fluid Intake Monitor")).toBeInTheDocument();
  });

  test("persists theme preference", () => {
    // Set theme in localStorage
    localStorage.setItem("theme", "dark");

    render(<App />);

    // Should apply dark theme
    expect(document.documentElement).toHaveAttribute("data-theme", "dark");
  });

  test("handles form validation errors", async () => {
    const user = userEvent.setup();
    render(<App />);

    const submitButton = screen.getByRole("button", { name: /cek asupan/i });
    await user.click(submitButton);

    // Should show validation errors
    expect(screen.getAllByText(/field ini wajib diisi/i)).toHaveLength(2);
  });

  test("responsive design elements are present", () => {
    render(<App />);

    const app = document.querySelector(".App");
    expect(app).toBeInTheDocument();

    const header = document.querySelector("header");
    expect(header).toBeInTheDocument();

    const main = document.querySelector("main");
    expect(main).toBeInTheDocument();
  });
});
