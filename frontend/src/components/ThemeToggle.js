import React from "react";
import { useTheme } from "../contexts/ThemeContext";
import "../styles/ThemeToggle.css";

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  const handleKeyDown = (event) => {
    // Allow Enter and Space to trigger the toggle
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleTheme();
    }
  };

  return (
    <button className="theme-toggle" onClick={toggleTheme} onKeyDown={handleKeyDown} aria-label={`${theme === "light" ? "Switch to dark mode" : "Switch to light mode"}`} aria-checked={theme === "dark"} role="switch" type="button">
      <div className="theme-toggle-icon" aria-hidden="true">
        {theme === "light" ? (
          // Sun icon
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" role="img" aria-label="Sun icon">
            <circle cx="12" cy="12" r="5" />
            <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
          </svg>
        ) : (
          // Moon icon
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" role="img" aria-label="Moon icon">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        )}
      </div>
      <span className="sr-only">{theme === "light" ? "Current theme: Light mode. Click to switch to dark mode." : "Current theme: Dark mode. Click to switch to light mode."}</span>
    </button>
  );
};

export default ThemeToggle;
