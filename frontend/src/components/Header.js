import React from "react";
import { useLanguage } from "../contexts/LanguageContext";
import { getMessage } from "../utils/messages";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";
import "../styles/Header.css";

const Header = () => {
  const { language } = useLanguage();

  return (
    <header className="header" role="banner">
      <div className="header-content">
        <div className="header-left">
          <h1 className="app-title" id="main-title">
            {getMessage("appTitle", language)}
          </h1>
        </div>
        <nav className="header-right" role="navigation" aria-label={language === "id" ? "Pengaturan aplikasi" : "Application settings"}>
          <LanguageToggle />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
};

export default Header;
