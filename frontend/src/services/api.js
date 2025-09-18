import axios from "axios";
import { getMessage } from "../utils/messages";

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000/api";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000, // 15 second timeout
});

// Request interceptor for logging and adding language header
api.interceptors.request.use(
  (config) => {
    // Add language preference to headers
    const language = localStorage.getItem("language") || "id";
    config.headers["Accept-Language"] = language;

    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`Response received from ${response.config.url}:`, response.status);
    return response;
  },
  (error) => {
    console.error("Response error:", error);

    // Enhance error object with user-friendly messages
    const language = localStorage.getItem("language") || "id";

    if (!error.response) {
      // Network error
      error.userMessage = getMessage("error.network", language);
      error.type = "network";
    } else {
      // HTTP error
      const status = error.response.status;
      const data = error.response.data;

      switch (status) {
        case 400:
          error.userMessage = data.message || getMessage("error.validation", language);
          error.type = "validation";
          error.fieldErrors = data.field_errors || {};
          break;
        case 404:
          error.userMessage = getMessage("error.notFound", language);
          error.type = "notFound";
          break;
        case 500:
        case 502:
        case 503:
        case 504:
          error.userMessage = getMessage("error.server", language);
          error.type = "server";
          break;
        default:
          error.userMessage = getMessage("error.server", language);
          error.type = "unknown";
      }
    }

    return Promise.reject(error);
  }
);

// Enhanced retry mechanism for failed requests
const retryRequest = async (requestFn, options = {}) => {
  const { maxRetries = 3, initialDelay = 1000, maxDelay = 10000, retryCondition = (error) => !error.response || error.response.status >= 500 } = options;

  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await requestFn();
    } catch (error) {
      lastError = error;

      if (attempt === maxRetries) {
        throw error;
      }

      // Check if we should retry this error
      if (!retryCondition(error)) {
        throw error; // Don't retry client errors (4xx) or other non-retryable errors
      }

      // Calculate delay with exponential backoff and jitter
      const baseDelay = Math.min(initialDelay * Math.pow(2, attempt - 1), maxDelay);
      const jitter = Math.random() * 0.1 * baseDelay; // Add up to 10% jitter
      const delayTime = Math.floor(baseDelay + jitter);

      console.log(`Attempt ${attempt} failed, retrying in ${delayTime}ms...`);
      await new Promise((resolve) => setTimeout(resolve, delayTime));
    }
  }

  throw lastError;
};

// API service functions with comprehensive error handling
export const fluidIntakeAPI = {
  /**
   * Submit fluid intake data to the backend
   * @param {Object} data - Intake data with target_amount and actual_amount
   * @returns {Promise} API response
   */
  submitIntake: async (data) => {
    try {
      return await retryRequest(() => api.post("/fluid-intake/", data), {
        maxRetries: 3,
        retryCondition: (error) => !error.response || error.response.status >= 500,
      });
    } catch (error) {
      console.error("Failed to submit fluid intake:", error);
      throw error;
    }
  },

  /**
   * Get the latest fluid intake entry
   * @returns {Promise} API response with latest intake data
   */
  getLatestIntake: async () => {
    try {
      return await retryRequest(() => api.get("/fluid-intake/latest/"), {
        maxRetries: 2,
        retryCondition: (error) => !error.response || error.response.status >= 500,
      });
    } catch (error) {
      console.error("Failed to get latest intake:", error);
      throw error;
    }
  },

  /**
   * Get fluid intake history (if endpoint exists)
   * @param {Object} params - Query parameters (limit, offset, etc.)
   * @returns {Promise} API response with intake history
   */
  getIntakeHistory: async (params = {}) => {
    try {
      return await retryRequest(() => api.get("/fluid-intake/", { params }), {
        maxRetries: 2,
        retryCondition: (error) => !error.response || error.response.status >= 500,
      });
    } catch (error) {
      console.error("Failed to get intake history:", error);
      throw error;
    }
  },
};

export const preferencesAPI = {
  /**
   * Set user preferences (language, theme)
   * @param {Object} data - Preferences data
   * @returns {Promise} API response
   */
  setPreferences: async (data) => {
    try {
      return await retryRequest(() => api.post("/preferences/", data), {
        maxRetries: 3,
        retryCondition: (error) => !error.response || error.response.status >= 500,
      });
    } catch (error) {
      console.error("Failed to set preferences:", error);
      throw error;
    }
  },

  /**
   * Get user preferences
   * @returns {Promise} API response with user preferences
   */
  getPreferences: async () => {
    try {
      return await retryRequest(() => api.get("/preferences/"), {
        maxRetries: 2,
        retryCondition: (error) => !error.response || error.response.status >= 500,
      });
    } catch (error) {
      console.error("Failed to get preferences:", error);
      throw error;
    }
  },
};

// Business logic API with backend integration
export const businessLogicAPI = {
  /**
   * Compare intake with target and get feedback message
   * @param {number} targetAmount - Target fluid intake amount
   * @param {number} actualAmount - Actual fluid intake amount
   * @param {string} language - Language preference ('id' or 'en')
   * @returns {Promise} Comparison result with status and message
   */
  compareIntake: async (targetAmount, actualAmount, language = "id") => {
    try {
      // Submit intake data to backend
      const response = await fluidIntakeAPI.submitIntake({
        target_amount: targetAmount,
        actual_amount: actualAmount,
      });

      // Calculate comparison result
      const percentage = (actualAmount / targetAmount) * 100;
      let status, message;

      // Use backend messages if available, otherwise fallback to client-side logic
      if (response.data.comparison_result) {
        status = response.data.comparison_result.status;
        message = response.data.comparison_result.message;
      } else {
        // Client-side comparison logic as fallback
        if (actualAmount < targetAmount) {
          status = "kurang";
          message = getMessage("results.kurang", language);
        } else if (actualAmount === targetAmount) {
          status = "sama";
          message = getMessage("results.sama", language);
        } else {
          status = "lebih";
          message = getMessage("results.lebih", language);
        }
      }

      return {
        ...response,
        data: {
          ...response.data,
          status,
          message,
          percentage: Math.round(percentage * 10) / 10,
          target_amount: targetAmount,
          actual_amount: actualAmount,
          difference: actualAmount - targetAmount,
        },
      };
    } catch (error) {
      console.error("Failed to compare intake:", error);
      throw error;
    }
  },

  /**
   * Get intake comparison without submitting new data
   * @param {number} targetAmount - Target amount
   * @param {number} actualAmount - Actual amount
   * @param {string} language - Language preference
   * @returns {Object} Comparison result
   */
  getComparisonResult: (targetAmount, actualAmount, language = "id") => {
    const percentage = (actualAmount / targetAmount) * 100;
    let status, message;

    if (actualAmount < targetAmount) {
      status = "kurang";
      message = getMessage("results.kurang", language);
    } else if (actualAmount === targetAmount) {
      status = "sama";
      message = getMessage("results.sama", language);
    } else {
      status = "lebih";
      message = getMessage("results.lebih", language);
    }

    return {
      status,
      message,
      percentage: Math.round(percentage * 10) / 10,
      target_amount: targetAmount,
      actual_amount: actualAmount,
      difference: actualAmount - targetAmount,
    };
  },
};

export default api;
