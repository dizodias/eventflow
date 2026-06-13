import { StrictMode, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import './index.css';
import App from './App.tsx';
import i18n, { initI18n } from './i18n';
import { usePreferencesStore } from './store/preferencesStore';

usePreferencesStore.getState().hydrate();

const locale = usePreferencesStore.getState().locale;

usePreferencesStore.subscribe((state, prev) => {
  if (state.locale !== prev.locale) {
    i18n.changeLanguage(state.locale);
  }
});

function Root() {
  useEffect(() => {
    const unsubscribe = usePreferencesStore.subscribe((state) => {
      document.documentElement.setAttribute('data-theme', state.resolvedTheme);
      document.documentElement.lang = state.locale === 'pt-BR' ? 'pt-BR' : 'en';
    });
    return unsubscribe;
  }, []);

  return (
    <StrictMode>
      <I18nextProvider i18n={i18n}>
        <App />
      </I18nextProvider>
    </StrictMode>
  );
}

initI18n(locale).then(() => {
  createRoot(document.getElementById('root')!).render(<Root />);
});
