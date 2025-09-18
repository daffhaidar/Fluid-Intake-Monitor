import React from "react";
import { useLanguage } from "../contexts/LanguageContext";
import "../styles/LanguageToggle.css";

const LanguageToggle = () => {
  const { language, toggleLanguage } = useLanguage();

  const handleKeyDown = (event) => {
    // Allow Enter and Space to trigger the toggle
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleLanguage();
    }
  };

  return (
    <button
      className="language-toggle"
      onClick={toggleLanguage}
      onKeyDown={handleKeyDown}
      aria-label={`${language === "id" ? "Ganti ke bahasa Inggris" : "Switch to Indonesian"}`}
      aria-checked={language === "en"}
      role="switch"
      type="button"
    >
      <div className="language-toggle-content">
        <span className={`lang-option ${language === "id" ? "active" : ""}`} aria-hidden="true">
          ID
        </span>
        <div className="toggle-slider" aria-hidden="true">
          <div className={`slider-thumb ${language === "en" ? "slide-right" : ""}`} />
        </div>
        <span className={`lang-option ${language === "en" ? "active" : ""}`} aria-hidden="true">
          EN
        </span>
      </div>
      <span className="sr-only">{language === "id" ? `Bahasa saat ini: Indonesia. Klik untuk ganti ke bahasa Inggris.` : `Current language: English. Click to switch to Indonesian.`}</span>
    </button>
  );
};

export default LanguageToggle;
