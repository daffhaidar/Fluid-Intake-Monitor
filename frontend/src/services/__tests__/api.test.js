// Mock axios before importing anything
jest.mock("axios", () => {
  const mockAxiosInstance = {
    post: jest.fn(),
    get: jest.fn(),
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
  };

  return {
    create: jest.fn(() => mockAxiosInstance),
  };
});

// Mock getMessage
jest.mock("../../utils/messages", () => ({
  getMessage: jest.fn((key, language) => {
    const messages = {
      "results.kurang": { id: "Kurang dari target", en: "Below target" },
      "results.sama": { id: "Sesuai target", en: "Meets target" },
      "results.lebih": { id: "Melebihi target", en: "Exceeds target" },
    };
    return messages[key]?.[language] || `${key}_${language}`;
  }),
}));

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(() => "id"),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;

import axios from "axios";
import { fluidIntakeAPI, preferencesAPI, businessLogicAPI } from "../api";
import { getMessage } from "../../utils/messages";

describe("API Service Tests", () => {
  let mockAxiosInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue("id");

    // Get the mock axios instance
    const axios = require("axios");
    mockAxiosInstance = axios.create();
  });

  describe("fluidIntakeAPI", () => {
    describe("submitIntake", () => {
      it("should successfully submit intake data", async () => {
        const mockData = { target_amount: 2000, actual_amount: 1800 };
        const mockResponse = { data: { id: 1, ...mockData } };

        mockAxiosInstance.post.mockResolvedValue(mockResponse);

        const result = await fluidIntakeAPI.submitIntake(mockData);

        expect(mockAxiosInstance.post).toHaveBeenCalledWith("/fluid-intake/", mockData);
        expect(result).toEqual(mockResponse);
      });

      it("should handle API errors", async () => {
        const mockData = { target_amount: 2000, actual_amount: 1800 };
        const mockError = new Error("API Error");
        mockError.response = { status: 400, data: { message: "Validation failed" } };

        mockAxiosInstance.post.mockRejectedValue(mockError);

        await expect(fluidIntakeAPI.submitIntake(mockData)).rejects.toThrow("API Error");
      });
    });

    describe("getLatestIntake", () => {
      it("should successfully get latest intake", async () => {
        const mockResponse = {
          data: {
            id: 1,
            target_amount: 2000,
            actual_amount: 1800,
            created_at: "2023-01-01T00:00:00Z",
          },
        };

        mockAxiosInstance.get.mockResolvedValue(mockResponse);

        const result = await fluidIntakeAPI.getLatestIntake();

        expect(mockAxiosInstance.get).toHaveBeenCalledWith("/fluid-intake/latest/");
        expect(result).toEqual(mockResponse);
      });
    });

    describe("getIntakeHistory", () => {
      it("should successfully get intake history with parameters", async () => {
        const mockParams = { limit: 10, offset: 0 };
        const mockResponse = {
          data: {
            results: [
              { id: 1, target_amount: 2000, actual_amount: 1800 },
              { id: 2, target_amount: 2000, actual_amount: 2100 },
            ],
            count: 2,
          },
        };

        mockAxiosInstance.get.mockResolvedValue(mockResponse);

        const result = await fluidIntakeAPI.getIntakeHistory(mockParams);

        expect(mockAxiosInstance.get).toHaveBeenCalledWith("/fluid-intake/", { params: mockParams });
        expect(result).toEqual(mockResponse);
      });
    });
  });

  describe("preferencesAPI", () => {
    describe("setPreferences", () => {
      it("should successfully set preferences", async () => {
        const mockData = { language: "en", theme: "dark" };
        const mockResponse = { data: { id: 1, ...mockData } };

        mockAxiosInstance.post.mockResolvedValue(mockResponse);

        const result = await preferencesAPI.setPreferences(mockData);

        expect(mockAxiosInstance.post).toHaveBeenCalledWith("/preferences/", mockData);
        expect(result).toEqual(mockResponse);
      });
    });

    describe("getPreferences", () => {
      it("should successfully get preferences", async () => {
        const mockResponse = {
          data: { id: 1, language: "id", theme: "light" },
        };

        mockAxiosInstance.get.mockResolvedValue(mockResponse);

        const result = await preferencesAPI.getPreferences();

        expect(mockAxiosInstance.get).toHaveBeenCalledWith("/preferences/");
        expect(result).toEqual(mockResponse);
      });
    });
  });

  describe("businessLogicAPI", () => {
    describe("compareIntake", () => {
      it("should compare intake and return result with backend data", async () => {
        const targetAmount = 2000;
        const actualAmount = 1800;
        const language = "id";

        const mockResponse = {
          data: {
            id: 1,
            target_amount: targetAmount,
            actual_amount: actualAmount,
            comparison_result: {
              status: "kurang",
              message: "Asupan cairan Anda masih kurang dari target.",
            },
          },
        };

        mockAxiosInstance.post.mockResolvedValue(mockResponse);

        const result = await businessLogicAPI.compareIntake(targetAmount, actualAmount, language);

        expect(result.data.status).toBe("kurang");
        expect(result.data.message).toBe("Asupan cairan Anda masih kurang dari target.");
        expect(result.data.percentage).toBe(90);
        expect(result.data.difference).toBe(-200);
      });

      it("should fallback to client-side logic when backend doesn't provide comparison", async () => {
        const targetAmount = 2000;
        const actualAmount = 2000;
        const language = "id";

        const mockResponse = {
          data: {
            id: 1,
            target_amount: targetAmount,
            actual_amount: actualAmount,
          },
        };

        mockAxiosInstance.post.mockResolvedValue(mockResponse);

        const result = await businessLogicAPI.compareIntake(targetAmount, actualAmount, language);

        expect(result.data.status).toBe("sama");
        expect(result.data.percentage).toBe(100);
        expect(getMessage).toHaveBeenCalledWith("results.sama", language);
      });

      it("should handle excessive intake", async () => {
        const targetAmount = 2000;
        const actualAmount = 2500;
        const language = "en";

        const mockResponse = {
          data: {
            id: 1,
            target_amount: targetAmount,
            actual_amount: actualAmount,
          },
        };

        mockAxiosInstance.post.mockResolvedValue(mockResponse);

        const result = await businessLogicAPI.compareIntake(targetAmount, actualAmount, language);

        expect(result.data.status).toBe("lebih");
        expect(result.data.percentage).toBe(125);
        expect(result.data.difference).toBe(500);
        expect(getMessage).toHaveBeenCalledWith("results.lebih", language);
      });
    });

    describe("getComparisonResult", () => {
      it("should return comparison result without API call", () => {
        const targetAmount = 2000;
        const actualAmount = 1500;
        const language = "id";

        const result = businessLogicAPI.getComparisonResult(targetAmount, actualAmount, language);

        expect(result.status).toBe("kurang");
        expect(result.percentage).toBe(75);
        expect(result.difference).toBe(-500);
        expect(getMessage).toHaveBeenCalledWith("results.kurang", language);
      });
    });
  });

  describe("Error Handling", () => {
    it("should handle network errors", async () => {
      const networkError = new Error("Network Error");
      networkError.code = "NETWORK_ERROR";

      mockAxiosInstance.post.mockRejectedValue(networkError);

      await expect(fluidIntakeAPI.submitIntake({ target_amount: 2000, actual_amount: 1800 })).rejects.toThrow("Network Error");
    });

    it("should handle validation errors", async () => {
      const validationError = new Error("Validation Error");
      validationError.response = {
        status: 400,
        data: {
          message: "Invalid data",
          field_errors: { target_amount: ["Must be positive"] },
        },
      };

      mockAxiosInstance.post.mockRejectedValue(validationError);

      await expect(fluidIntakeAPI.submitIntake({ target_amount: -1, actual_amount: 1800 })).rejects.toThrow("Validation Error");
    });
  });
});
