import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import pt from "./locales/pt.json";

export const SUPPORTED_LANGS = ["pt"] as const;
export type SupportedLang = (typeof SUPPORTED_LANGS)[number];

if (!i18n.isInitialized) {
  i18n
    .use(initReactI18next)
    .init({
      resources: {
        pt: { translation: pt },
      },
      lng: "pt",
      fallbackLng: "pt",
      supportedLngs: ["pt"],
      load: "languageOnly",
      nonExplicitSupportedLngs: true,
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
}

export function getCurrentLang(): SupportedLang {
  return "pt";
}

export default i18n;