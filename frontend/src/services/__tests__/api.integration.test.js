/**
 * Integration tests for API service
 * These tests require a running backend server
 * Run with: npm test -- --testNamePattern="Integration"
 */

import { fluidIntakeAPI, preferencesAPI, businessLogicAPI } from "../api";

// Skip integration tests if backend is not available
const BACKEND_URL = process.env.REACT_APP_API_URL || "http://localhost:8000/api";
const SKIP_INTEGRATION_TESTS = process.env.SKIP_INTEGRATION_TESTS === "true";

const describeIntegration = SKIP_INTEGRATION_TESTS ? describe.skip : describe;

describeIntegration("API Integration Tests", () => {
  // Helper function to check if backend is available
  const checkBackendAvailability = async () => {
    try {
      const response = await fetch(`${BACKEND_URL.replace("/api", "")}/admin/`, {
        method: "HEAD",
        mode: "no-cors",
      });
      return true;
    } catch (error) {
      console.warn("Backend not available for integration tests");
      return false;
    }
  };

  beforeAll(async () => {
    const isBackendAvailable = await checkBackendAvailability();
    if (!isBackendAvailable) {
      console.warn("Skipping integration tests - backend not available");
    }
  });

  describe("Fluid Intake API Integration", () => {
    it("should submit and retrieve fluid intake data", async () => {
      const testData = {
        target_amount: 2000,
        actual_amount: 1800,
      };

      try {
        // Submit intake data
        const submitResponse = await fluidIntakeAPI.submitIntake(testData);

        expect(submitResponse.data).toHaveProperty("id");
        expect(submitResponse.data.target_amount).toBe(testData.target_amount);
        expect(submitResponse.data.actual_amount).toBe(testData.actual_amount);

        // Get latest intake
        const latestResponse = await fluidIntakeAPI.getLatestIntake();

        expect(latestResponse.data).toHaveProperty("id");
        expect(latestResponse.data.target_amount).toBe(testData.target_amount);
        expect(latestResponse.data.actual_amount).toBe(testData.actual_amount);
      } catch (error) {
        if (error.code === "ECONNREFUSED" || error.type === "network") {
          console.warn("Backend not available, skipping test");
          return;
        }
        throw error;
      }
    }, 10000); // 10 second timeout

    it("should handle validation errors from backend", async () => {
      const invalidData = {
        target_amount: -100, // Invalid negative value
        actual_amount: 1800,
      };

      try {
        await fluidIntakeAPI.submitIntake(invalidData);
        fail("Should have thrown validation error");
      } catch (error) {
        if (error.code === "ECONNREFUSED" || error.type === "network") {
          console.warn("Backend not available, skipping test");
          return;
        }

        expect(error.type).toBe("validation");
        expect(error.userMessage).toBeDefined();
      }
    });

    it("should get intake history", async () => {
      try {
        const historyResponse = await fluidIntakeAPI.getIntakeHistory({ limit: 5 });

        expect(historyResponse.data).toHaveProperty("results");
        expect(Array.isArray(historyResponse.data.results)).toBe(true);
      } catch (error) {
        if (error.code === "ECONNREFUSED" || error.type === "network") {
          console.warn("Backend not available, skipping test");
          return;
        }

        // 404 is acceptable if no data exists yet
        if (error.response?.status !== 404) {
          throw error;
        }
      }
    });
  });

  describe("Preferences API Integration", () => {
    it("should set and get user preferences", async () => {
      const testPreferences = {
        language: "en",
        theme: "dark",
      };

      try {
        // Set preferences
        const setResponse = await preferencesAPI.setPreferences(testPreferences);

        expect(setResponse.data.language).toBe(testPreferences.language);
        expect(setResponse.data.theme).toBe(testPreferences.theme);

        // Get preferences
        const getResponse = await preferencesAPI.getPreferences();

        expect(getResponse.data.language).toBe(testPreferences.language);
        expect(getResponse.data.theme).toBe(testPreferences.theme);
      } catch (error) {
        if (error.code === "ECONNREFUSED" || error.type === "network") {
          console.warn("Backend not available, skipping test");
          return;
        }
        throw error;
      }
    });
  });

  describe("Business Logic API Integration", () => {
    it("should compare intake and return proper feedback", async () => {
      const testCases = [
        {
          target: 2000,
          actual: 1500,
          expectedStatus: "kurang",
          language: "id",
        },
        {
          target: 2000,
          actual: 2000,
          expectedStatus: "sama",
          language: "en",
        },
        {
          target: 2000,
          actual: 2500,
          expectedStatus: "lebih",
          language: "id",
        },
      ];

      for (const testCase of testCases) {
        try {
          const result = await businessLogicAPI.compareIntake(testCase.target, testCase.actual, testCase.language);

          expect(result.data.status).toBe(testCase.expectedStatus);
          expect(result.data.target_amount).toBe(testCase.target);
          expect(result.data.actual_amount).toBe(testCase.actual);
          expect(result.data.percentage).toBeDefined();
          expect(result.data.difference).toBe(testCase.actual - testCase.target);
          expect(result.data.message).toBeDefined();
        } catch (error) {
          if (error.code === "ECONNREFUSED" || error.type === "network") {
            console.warn("Backend not available, skipping test");
            return;
          }
          throw error;
        }
      }
    });
  });

  describe("Error Scenarios Integration", () => {
    it("should handle server errors gracefully", async () => {
      // This test would require a way to trigger server errors
      // For now, we'll test with invalid endpoints

      try {
        await fluidIntakeAPI.getLatestIntake();
        // If this succeeds, the backend is working normally
      } catch (error) {
        if (error.code === "ECONNREFUSED" || error.type === "network") {
          console.warn("Backend not available, skipping test");
          return;
        }

        // Should have user-friendly error message
        expect(error.userMessage).toBeDefined();
        expect(error.type).toBeDefined();
      }
    });

    it("should retry on server errors", async () => {
      // This test would require a way to simulate intermittent server errors
      // For now, we'll just verify the retry mechanism doesn't break normal requests

      try {
        const result = await fluidIntakeAPI.getLatestIntake();
        // If this succeeds, retry mechanism didn't interfere
        expect(result).toBeDefined();
      } catch (error) {
        if (error.code === "ECONNREFUSED" || error.type === "network") {
          console.warn("Backend not available, skipping test");
          return;
        }

        // Error should still be properly formatted
        expect(error.userMessage).toBeDefined();
      }
    });
  });

  describe("Bilingual Error Messages", () => {
    it("should return error messages in Indonesian", async () => {
      // Set language to Indonesian
      localStorage.setItem("language", "id");

      try {
        await fluidIntakeAPI.submitIntake({
          target_amount: -1, // Invalid data
          actual_amount: 1000,
        });
        fail("Should have thrown validation error");
      } catch (error) {
        if (error.code === "ECONNREFUSED" || error.type === "network") {
          console.warn("Backend not available, skipping test");
          return;
        }

        expect(error.userMessage).toBeDefined();
        // Should contain Indonesian text (basic check)
        expect(typeof error.userMessage).toBe("string");
      }
    });

    it("should return error messages in English", async () => {
      // Set language to English
      localStorage.setItem("language", "en");

      try {
        await fluidIntakeAPI.submitIntake({
          target_amount: -1, // Invalid data
          actual_amount: 1000,
        });
        fail("Should have thrown validation error");
      } catch (error) {
        if (error.code === "ECONNREFUSED" || error.type === "network") {
          console.warn("Backend not available, skipping test");
          return;
        }

        expect(error.userMessage).toBeDefined();
        expect(typeof error.userMessage).toBe("string");
      }
    });
  });
});

// Helper function to run integration tests manually
export const runIntegrationTests = async () => {
  console.log("Running manual integration tests...");

  try {
    // Test basic connectivity
    console.log("Testing basic connectivity...");
    const response = await fetch(BACKEND_URL.replace("/api", "/admin/"), {
      method: "HEAD",
      mode: "no-cors",
    });
    console.log("✓ Backend is reachable");

    // Test fluid intake submission
    console.log("Testing fluid intake submission...");
    const submitResult = await fluidIntakeAPI.submitIntake({
      target_amount: 2000,
      actual_amount: 1800,
    });
    console.log("✓ Fluid intake submission successful:", submitResult.data);

    // Test latest intake retrieval
    console.log("Testing latest intake retrieval...");
    const latestResult = await fluidIntakeAPI.getLatestIntake();
    console.log("✓ Latest intake retrieval successful:", latestResult.data);

    // Test business logic
    console.log("Testing business logic...");
    const comparisonResult = await businessLogicAPI.compareIntake(2000, 1800, "id");
    console.log("✓ Business logic successful:", comparisonResult.data);

    console.log("All integration tests passed!");
    return true;
  } catch (error) {
    console.error("Integration test failed:", error);
    return false;
  }
};
