import { usePreferencesStore } from '../store/preferencesStore';

export function formatDate(dateString: string): string {
  const locale = usePreferencesStore.getState().locale;
  const dateLocale = locale === 'pt-BR' ? 'pt-BR' : 'en-US';

  return new Date(dateString).toLocaleDateString(dateLocale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}
