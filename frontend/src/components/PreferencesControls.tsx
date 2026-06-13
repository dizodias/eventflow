import { useTranslation } from 'react-i18next';
import { usePreferencesStore } from '../store/preferencesStore';
import './PreferencesControls.css';

export function PreferencesControls() {
  const { t } = useTranslation();
  const resolvedTheme = usePreferencesStore((s) => s.resolvedTheme);
  const locale = usePreferencesStore((s) => s.locale);
  const toggleTheme = usePreferencesStore((s) => s.toggleTheme);
  const toggleLocale = usePreferencesStore((s) => s.toggleLocale);

  const isDark = resolvedTheme === 'dark';

  return (
    <div className="preferences-controls">
      <button
        type="button"
        className="preferences-controls__btn glass-button"
        onClick={toggleTheme}
        aria-label={isDark ? t('common.switchToLight') : t('common.switchToDark')}
        title={isDark ? t('common.switchToLight') : t('common.switchToDark')}
      >
        {isDark ? '☀' : '☾'}
      </button>
      <button
        type="button"
        className="preferences-controls__btn glass-button"
        onClick={toggleLocale}
        aria-label={locale === 'en' ? t('common.switchToPortuguese') : t('common.switchToEnglish')}
        title={locale === 'en' ? t('common.switchToPortuguese') : t('common.switchToEnglish')}
      >
        {locale === 'en' ? 'PT' : 'EN'}
      </button>
    </div>
  );
}
