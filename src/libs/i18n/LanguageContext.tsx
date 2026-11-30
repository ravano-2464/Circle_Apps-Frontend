import React, { createContext, useContext, useState } from "react";
import { Language, TranslationKey, translations } from "./translations";

interface ILanguageContext {
  lang: Language;
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  t: (key: TranslationKey) => string;
}

const STORAGE_KEY = "circle_lang";

export const LanguageContext = createContext<ILanguageContext>({
  lang: "en",
  setLang: () => {},
  toggleLang: () => {},
  t: (key) => translations.en[key],
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === "id" ? "id" : "en";
  });

  const setLang = (next: Language) => {
    localStorage.setItem(STORAGE_KEY, next);
    setLangState(next);
  };

  const toggleLang = () => {
    setLang(lang === "en" ? "id" : "en");
  };

  const t = (key: TranslationKey): string => {
    return translations[lang][key] || translations.en[key];
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useLanguage = () => useContext(LanguageContext);
