import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ptBR from './locales/pt-BR.json';
import type { Locale } from '../store/preferencesStore';

export async function initI18n(locale: Locale) {
  if (i18n.isInitialized) {
    await i18n.changeLanguage(locale);
    return i18n;
  }

  await i18n.use(initReactI18next).init({
    resources: {
      en: { translation: en },
      'pt-BR': { translation: ptBR },
    },
    lng: locale,
    fallbackLng: 'pt-BR',
    interpolation: { escapeValue: false },
  });

  return i18n;
}

export default i18n;
