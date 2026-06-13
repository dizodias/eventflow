import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fetchProfile } from '../api/meApi';
import { useAuthStore } from '../store/authStore';
import { PreferencesControls } from './PreferencesControls';
import './GlassLayout.css';

interface GlassLayoutProps {
  children: ReactNode;
}

export function GlassLayout({ children }: GlassLayoutProps) {
  const { t } = useTranslation();
  const { login, role, displayName, isAuthenticated, logout, setDisplayName } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      return;
    }

    if (displayName) {
      return;
    }

    fetchProfile()
      .then((profile) => setDisplayName(profile.name ?? null))
      .catch(() => setDisplayName(null));
  }, [isAuthenticated, displayName, setDisplayName]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="glass-layout">
      <div className="glass-layout__blob glass-layout__blob--one" />
      <div className="glass-layout__blob glass-layout__blob--two" />
      <div className="glass-layout__blob glass-layout__blob--three" />

      {isAuthenticated && (
        <nav className="glass-nav glass-panel">
          <Link to="/events" className="glass-nav__brand">
            {t('common.brand')}
          </Link>
          <div className="glass-nav__links">
            <Link to="/events" className="glass-nav__link">{t('nav.events')}</Link>
            <Link to="/participants" className="glass-nav__link">{t('nav.participants')}</Link>
            <Link to="/my-events" className="glass-nav__link">{t('nav.myEvents')}</Link>
            <Link to="/profile" className="glass-nav__link">{t('nav.profile')}</Link>
            {role === 'ADMIN' && (
              <Link to="/registrations" className="glass-nav__link">{t('nav.registrations')}</Link>
            )}
          </div>
          <div className="glass-nav__user">
            <Link to="/profile" className="glass-nav__display-name">
              {displayName ?? login}
            </Link>
            <PreferencesControls />
            <span className="badge">{role}</span>
            <button type="button" className="glass-button" onClick={handleLogout}>
              {t('common.logout')}
            </button>
          </div>
        </nav>
      )}

      <main className="glass-layout__content">{children}</main>
    </div>
  );
}
