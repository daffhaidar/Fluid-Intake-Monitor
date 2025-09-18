import React, { useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { getMessage } from "../utils/messages";
import { fluidIntakeAPI } from "../services/api";
import "../styles/FluidIntakeForm.css";

const FluidIntakeForm = ({ onSubmitSuccess, onSubmitError }) => {
  const { language } = useLanguage();
  const [formData, setFormData] = useState({
    target_amount: "",
    actual_amount: "",
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    // Validate target amount
    if (!formData.target_amount) {
      newErrors.target_amount = getMessage("validation.required", language);
    } else if (parseFloat(formData.target_amount) < 100) {
      newErrors.target_amount = getMessage("validation.positiveNumber", language);
    }

    // Validate actual amount
    if (!formData.actual_amount) {
      newErrors.actual_amount = getMessage("validation.required", language);
    } else if (parseFloat(formData.actual_amount) < 0) {
      newErrors.actual_amount = getMessage("validation.nonNegative", language);
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);

    try {
      const submitData = {
        target_amount: parseFloat(formData.target_amount),
        actual_amount: parseFloat(formData.actual_amount),
      };

      const response = await fluidIntakeAPI.submitIntake(submitData);

      if (onSubmitSuccess) {
        onSubmitSuccess(response.data);
      }

      // Reset form
      setFormData({
        target_amount: "",
        actual_amount: "",
      });
      setErrors({});
    } catch (error) {
      console.error("Error submitting fluid intake:", error);

      // Use enhanced error handling from API service
      let errorMessage = error.userMessage || getMessage("error.server", language);

      // Handle field-specific validation errors
      if (error.type === "validation" && error.fieldErrors) {
        setErrors(error.fieldErrors);
        errorMessage = getMessage("error.validation", language);
      }

      if (onSubmitError) {
        onSubmitError(errorMessage);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="fluid-intake-form-container" role="main" aria-labelledby="form-heading">
      <h2 id="form-heading" className="sr-only">
        {language === "id" ? "Form Input Asupan Cairan" : "Fluid Intake Input Form"}
      </h2>
      <form className="fluid-intake-form" onSubmit={handleSubmit} noValidate aria-describedby={isLoading ? "loading-status" : undefined}>
        <div className="form-group">
          <label htmlFor="target_amount" className="form-label">
            {getMessage("targetAmount", language)}
            <span className="required-indicator" aria-label={language === "id" ? "wajib diisi" : "required"}>
              *
            </span>
          </label>
          <input
            type="number"
            id="target_amount"
            name="target_amount"
            value={formData.target_amount}
            onChange={handleInputChange}
            placeholder={getMessage("targetPlaceholder", language)}
            className={`form-input ${errors.target_amount ? "error" : ""}`}
            step="50"
            min="100"
            disabled={isLoading}
            required
            aria-invalid={errors.target_amount ? "true" : "false"}
            aria-describedby={errors.target_amount ? "target-error" : "target-help"}
          />
          <div id="target-help" className="sr-only">
            {language === "id" ? "Masukkan target asupan cairan harian dalam mL, minimal 100 mL" : "Enter daily fluid intake target in mL, minimum 100 mL"}
          </div>
          {errors.target_amount && (
            <span id="target-error" className="error-message" role="alert" aria-live="polite">
              {errors.target_amount}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="actual_amount" className="form-label">
            {getMessage("actualAmount", language)}
            <span className="required-indicator" aria-label={language === "id" ? "wajib diisi" : "required"}>
              *
            </span>
          </label>
          <input
            type="number"
            id="actual_amount"
            name="actual_amount"
            value={formData.actual_amount}
            onChange={handleInputChange}
            placeholder={getMessage("actualPlaceholder", language)}
            className={`form-input ${errors.actual_amount ? "error" : ""}`}
            step="50"
            min="0"
            disabled={isLoading}
            required
            aria-invalid={errors.actual_amount ? "true" : "false"}
            aria-describedby={errors.actual_amount ? "actual-error" : "actual-help"}
          />
          <div id="actual-help" className="sr-only">
            {language === "id" ? "Masukkan jumlah cairan yang sudah dikonsumsi dalam mL" : "Enter the amount of fluid already consumed in mL"}
          </div>
          {errors.actual_amount && (
            <span id="actual-error" className="error-message" role="alert" aria-live="polite">
              {errors.actual_amount}
            </span>
          )}
        </div>

        <button type="submit" className="submit-button" disabled={isLoading} aria-describedby={isLoading ? "loading-status" : undefined}>
          {isLoading ? getMessage("loading", language) : getMessage("submitButton", language)}
        </button>

        {isLoading && (
          <div id="loading-status" className="sr-only" aria-live="polite">
            {language === "id" ? "Sedang memproses data..." : "Processing data..."}
          </div>
        )}
      </form>
    </section>
  );
};

export default FluidIntakeForm;
