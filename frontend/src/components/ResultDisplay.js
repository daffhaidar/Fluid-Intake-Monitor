import React, { useEffect, useState } from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { getMessage } from "../utils/messages";
import "../styles/ResultDisplay.css";

const ResultDisplay = ({ result, isVisible }) => {
  const { language } = useLanguage();
  const [animatedPercentage, setAnimatedPercentage] = useState(0);
  const [showDetails, setShowDetails] = useState(false);

  // Animate percentage counter when result becomes visible
  useEffect(() => {
    if (isVisible && result) {
      setAnimatedPercentage(0);
      setShowDetails(false);

      // Start percentage animation
      const targetPercentage = result.percentage;
      const duration = 1500; // 1.5 seconds
      const steps = 60;
      const increment = targetPercentage / steps;
      let currentStep = 0;

      const timer = setInterval(() => {
        currentStep++;
        const currentPercentage = Math.min(increment * currentStep, targetPercentage);
        setAnimatedPercentage(Math.round(currentPercentage * 10) / 10);

        if (currentStep >= steps || currentPercentage >= targetPercentage) {
          clearInterval(timer);
          setAnimatedPercentage(targetPercentage);
          // Show details after percentage animation completes
          setTimeout(() => setShowDetails(true), 300);
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [isVisible, result]);

  if (!result || !isVisible) {
    return null;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case "kurang":
        return "warning"; // Yellow/Orange for insufficient intake
      case "sama":
        return "success"; // Green for perfect intake
      case "lebih":
        return "danger"; // Red for excessive intake
      default:
        return "info";
    }
  };

  const getStatusIcon = (status) => {
    const getAriaLabel = (status) => {
      switch (status) {
        case "kurang":
          return language === "id" ? "Peringatan: asupan kurang" : "Warning: insufficient intake";
        case "sama":
          return language === "id" ? "Sukses: target tercapai" : "Success: target achieved";
        case "lebih":
          return language === "id" ? "Peringatan: asupan berlebih" : "Warning: excessive intake";
        default:
          return "";
      }
    };

    switch (status) {
      case "kurang":
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" role="img" aria-label={getAriaLabel(status)}>
            <path d="M12 9v3m0 3h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.268 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        );
      case "sama":
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" role="img" aria-label={getAriaLabel(status)}>
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
            <polyline points="22,4 12,14.01 9,11.01" />
          </svg>
        );
      case "lebih":
        return (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" role="img" aria-label={getAriaLabel(status)}>
            <circle cx="12" cy="12" r="10" />
            <line x1="15" y1="9" x2="9" y2="15" />
            <line x1="9" y1="9" x2="15" y2="15" />
          </svg>
        );
      default:
        return null;
    }
  };

  const getStatusMessage = (status) => {
    switch (status) {
      case "kurang":
        return getMessage("status.insufficient", language);
      case "sama":
        return getMessage("status.perfect", language);
      case "lebih":
        return getMessage("status.excessive", language);
      default:
        return "";
    }
  };

  const statusColor = getStatusColor(result.status);
  const displayPercentage = Math.min(animatedPercentage, 150); // Cap at 150% for display
  const progressWidth = Math.min(displayPercentage, 100);
  const overflowWidth = Math.max(0, Math.min(displayPercentage - 100, 50));

  return (
    <section className={`result-display ${isVisible ? "visible" : ""}`} role="region" aria-labelledby="result-heading" aria-live="polite">
      <div className={`result-card ${statusColor}`}>
        {/* Status Header with Icon and Percentage */}
        <header className="result-header">
          <div className={`result-icon ${statusColor}`} aria-hidden="true">
            {getStatusIcon(result.status)}
          </div>
          <div className="result-title">
            <h3 id="result-heading">{getStatusMessage(result.status)}</h3>
            <div className="percentage-display">
              <span className={`percentage ${statusColor}`} aria-label={`${animatedPercentage}% ${getMessage("progress.percentage", language)}`}>
                {animatedPercentage}%
              </span>
              <span className="percentage-label" aria-hidden="true">
                {getMessage("progress.percentage", language)}
              </span>
            </div>
          </div>
        </header>

        {/* Visual Progress Bar */}
        <div className="progress-container" role="img" aria-labelledby="progress-description">
          <div
            className="progress-bar"
            role="progressbar"
            aria-valuenow={Math.min(animatedPercentage, 100)}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-label={`${language === "id" ? "Progres asupan cairan" : "Fluid intake progress"}: ${animatedPercentage}%`}
          >
            <div
              className={`progress-fill ${statusColor}`}
              style={{
                width: `${progressWidth}%`,
                transition: "width 1.5s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            />
            {overflowWidth > 0 && (
              <div
                className="progress-overflow"
                style={{
                  width: `${overflowWidth}%`,
                  transition: "width 1.5s cubic-bezier(0.4, 0, 0.2, 1) 0.5s",
                }}
                aria-label={language === "id" ? "Kelebihan asupan" : "Excess intake"}
              />
            )}
          </div>
          <div className="progress-labels" aria-hidden="true">
            <span>0mL</span>
            <span className="target-label">{result.target_amount}mL</span>
            {result.percentage > 100 && <span className="overflow-label">{result.actual_amount}mL</span>}
          </div>
          <div id="progress-description" className="sr-only">
            {language === "id"
              ? `Grafik batang menunjukkan progres asupan cairan dari 0 mL hingga target ${result.target_amount} mL. Asupan aktual adalah ${result.actual_amount} mL atau ${animatedPercentage}% dari target.`
              : `Bar chart showing fluid intake progress from 0 mL to target ${result.target_amount} mL. Actual intake is ${result.actual_amount} mL or ${animatedPercentage}% of target.`}
          </div>
        </div>

        {/* Feedback Message */}
        <div className={`result-message ${statusColor}`} role="alert" aria-live="polite">
          <div className="message-content">
            <p>{result.message}</p>
          </div>
        </div>

        {/* Detailed Breakdown */}
        <div className={`result-details ${showDetails ? "visible" : ""}`} role="table" aria-label={language === "id" ? "Rincian asupan cairan" : "Fluid intake breakdown"}>
          <div className="detail-item" role="row">
            <span className="detail-label" role="rowheader">
              {getMessage("labels.target", language)}:
            </span>
            <span className="detail-value" role="cell">
              {result.target_amount}mL
            </span>
          </div>
          <div className="detail-item" role="row">
            <span className="detail-label" role="rowheader">
              {getMessage("labels.actual", language)}:
            </span>
            <span className="detail-value" role="cell">
              {result.actual_amount}mL
            </span>
          </div>
          <div className="detail-item" role="row">
            <span className="detail-label" role="rowheader">
              {getMessage("labels.difference", language)}:
            </span>
            <span
              className={`detail-value ${result.actual_amount >= result.target_amount ? "positive" : "negative"}`}
              role="cell"
              aria-label={`${result.actual_amount >= result.target_amount ? (language === "id" ? "Kelebihan" : "Excess") : language === "id" ? "Kekurangan" : "Deficit"} ${Math.abs(result.actual_amount - result.target_amount).toFixed(
                0
              )} mL`}
            >
              {result.actual_amount >= result.target_amount ? "+" : ""}
              {(result.actual_amount - result.target_amount).toFixed(0)}mL
            </span>
          </div>
        </div>

        {/* Status Indicator Bar */}
        <div className={`status-indicator ${statusColor}`} aria-hidden="true">
          <div className="indicator-dot"></div>
        </div>
      </div>
    </section>
  );
};

export default ResultDisplay;
