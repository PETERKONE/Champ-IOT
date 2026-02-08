// src/i18n.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import bm from './locales/bm.json';
import fr from './locales/fr.json';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      bm: { translation: bm },
      fr: { translation: fr }
    },
    lng: localStorage.getItem('language') || 'bm',
    fallbackLng: 'fr',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;