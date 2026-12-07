import { StrictMode, useEffect } from 'react';
import { I18nextProvider } from 'react-i18next';
import App from './App.tsx';
import i18n from './i18n';
import { usePreferencesStore } from './store/preferencesStore';

export default function Root() {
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
