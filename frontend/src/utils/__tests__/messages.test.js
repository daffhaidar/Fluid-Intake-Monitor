import { getMessage, messages } from "../messages";

describe("getMessage utility", () => {
  test("returns Indonesian message by default", () => {
    const message = getMessage("appTitle");
    expect(message).toBe("Monitor Asupan Cairan");
  });

  test("returns English message when specified", () => {
    const message = getMessage("appTitle", "en");
    expect(message).toBe("Fluid Intake Monitor");
  });

  test("returns nested message", () => {
    const message = getMessage("validation.required", "id");
    expect(message).toBe("Field ini wajib diisi");
  });

  test("returns key if message not found", () => {
    const message = getMessage("nonexistent.key");
    expect(message).toBe("nonexistent.key");
  });

  test("falls back to Indonesian if language not available", () => {
    const message = getMessage("appTitle", "fr");
    expect(message).toBe("Monitor Asupan Cairan");
  });

  test("handles deeply nested keys", () => {
    const message = getMessage("results.kurang", "en");
    expect(message).toBe("Your fluid intake is still below target. Drink more water!");
  });
});

describe("messages object", () => {
  test("contains all required message keys", () => {
    expect(messages.appTitle).toBeDefined();
    expect(messages.targetAmount).toBeDefined();
    expect(messages.actualAmount).toBeDefined();
    expect(messages.submitButton).toBeDefined();
    expect(messages.validation).toBeDefined();
    expect(messages.results).toBeDefined();
    expect(messages.loading).toBeDefined();
    expect(messages.error).toBeDefined();
  });

  test("all messages have both Indonesian and English versions", () => {
    const checkMessages = (obj, path = "") => {
      Object.keys(obj).forEach((key) => {
        const currentPath = path ? `${path}.${key}` : key;
        const value = obj[key];

        if (typeof value === "object" && value !== null && !value.id && !value.en) {
          // Recursively check nested objects
          checkMessages(value, currentPath);
        } else if (typeof value === "object" && value !== null) {
          // Check that both id and en exist
          expect(value.id).toBeDefined();
          expect(value.en).toBeDefined();
          expect(typeof value.id).toBe("string");
          expect(typeof value.en).toBe("string");
        }
      });
    };

    checkMessages(messages);
  });
});
