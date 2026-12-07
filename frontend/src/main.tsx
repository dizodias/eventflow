import { createRoot } from 'react-dom/client';
import './index.css';
import Root from './Root.tsx';
import i18n, { initI18n } from './i18n';
import { usePreferencesStore } from './store/preferencesStore';

usePreferencesStore.getState().hydrate();

const locale = usePreferencesStore.getState().locale;

usePreferencesStore.subscribe((state, prev) => {
  if (state.locale !== prev.locale) {
    i18n.changeLanguage(state.locale);
  }
});

initI18n(locale).then(() => {
  createRoot(document.getElementById('root')!).render(<Root />);
});
