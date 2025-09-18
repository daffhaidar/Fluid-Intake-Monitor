import React, { createContext, useContext, useState, useEffect } from "react";

const LanguageContext = createContext();

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    // Get language from localStorage or default to 'id'
    return localStorage.getItem("language") || "id";
  });

  useEffect(() => {
    // Save to localStorage
    localStorage.setItem("language", language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage((prevLang) => (prevLang === "id" ? "en" : "id"));
  };

  const value = {
    language,
    toggleLanguage,
    isIndonesian: language === "id",
    isEnglish: language === "en",
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};
