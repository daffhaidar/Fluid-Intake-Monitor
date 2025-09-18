import React, { useState } from "react";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import { useLanguage } from "./contexts/LanguageContext";
import Header from "./components/Header";
import FluidIntakeForm from "./components/FluidIntakeForm";
import ResultDisplay from "./components/ResultDisplay";

import { businessLogicAPI } from "./services/api";
import { getMessage } from "./utils/messages";
import "./styles/themes.css";
import "./App.css";

function AppContent() {
  const { language } = useLanguage();
  const [result, setResult] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [error, setError] = useState(null);

  const handleFormSubmit = async (formData) => {
    try {
      setError(null);
      setShowResult(false);

      const response = await businessLogicAPI.compareIntake(formData.target_amount, formData.actual_amount, language);

      setResult(response.data);
      setShowResult(true);
    } catch (error) {
      console.error("Error processing intake:", error);
      setError(getMessage("error.server", language));
    }
  };

  const handleFormError = (errorMessage) => {
    setError(errorMessage);
    setShowResult(false);
  };

  const handleCloseError = () => {
    setError(null);
  };

  return (
    <div className="App">
      {/* Skip Links for Keyboard Navigation */}
      <a href="#main-content" className="skip-link">
        {language === "id" ? "Lewati ke konten utama" : "Skip to main content"}
      </a>
      <a href="#main-title" className="skip-link">
        {language === "id" ? "Lewati ke judul" : "Skip to title"}
      </a>

      <Header />

      <main id="main-content" className="main-content" role="main">
        <div className="container">
          {/* Welcome Section */}
          <section className="welcome-message" role="banner" aria-labelledby="welcome-heading">
            <h2 id="welcome-heading">{getMessage("appTitle", language)}</h2>
            <p>
              {language === "id"
                ? "Pantau asupan cairan harian Anda dengan mudah. Masukkan target dan asupan aktual untuk mendapatkan feedback yang tepat."
                : "Monitor your daily fluid intake easily. Enter your target and actual intake to get appropriate feedback."}
            </p>
          </section>

          {error && (
            <div className="error-banner" role="alert" aria-live="assertive" aria-labelledby="error-heading">
              <div>
                <h3 id="error-heading" className="sr-only">
                  {language === "id" ? "Pesan Error" : "Error Message"}
                </h3>
                <p>{error}</p>
              </div>
              <button onClick={handleCloseError} className="error-close" aria-label={language === "id" ? "Tutup pesan error" : "Close error message"} type="button">
                ×
              </button>
            </div>
          )}

          <FluidIntakeForm onSubmitSuccess={handleFormSubmit} onSubmitError={handleFormError} />

          {showResult && <ResultDisplay result={result} isVisible={showResult} />}
        </div>
      </main>

      {/* Footer for additional accessibility info */}
      <footer role="contentinfo" className="app-footer">
        <div className="container">
          <p className="sr-only">
            {language === "id"
              ? "Aplikasi Monitor Asupan Cairan - Gunakan Tab untuk navigasi keyboard, Enter atau Space untuk mengaktifkan tombol"
              : "Fluid Intake Monitor App - Use Tab for keyboard navigation, Enter or Space to activate buttons"}
          </p>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AppContent />
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
