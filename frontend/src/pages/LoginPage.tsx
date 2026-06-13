import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { login } from '../api/authApi';
import { fetchProfile } from '../api/meApi';
import { getApiErrorMessage } from '../api/client';
import { useAuthStore } from '../store/authStore';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassInput } from '../components/GlassInput';
import { GlassButton } from '../components/GlassButton';
import { PreferencesControls } from '../components/PreferencesControls';
import './LoginPage.css';

const createLoginSchema = (t: TFunction) => z.object({
  login: z.string().min(1, t('validation.loginRequired')),
  password: z.string().min(1, t('validation.passwordRequired')),
});

type LoginForm = z.infer<ReturnType<typeof createLoginSchema>>;

export function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const setAuth = useAuthStore((s) => s.setAuth);
  const setDisplayName = useAuthStore((s) => s.setDisplayName);
  const [error, setError] = useState('');

  const loginSchema = useMemo(() => createLoginSchema(t), [t]);

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setError('');
    try {
      const response = await login(data);
      setAuth(response.token, response.login, response.role);
      try {
        const profile = await fetchProfile();
        setDisplayName(profile.name ?? null);
      } catch {
        setDisplayName(null);
      }
      navigate('/events');
    } catch (err) {
      setError(getApiErrorMessage(err, t));
    }
  };

  return (
    <GlassLayout>
      <div className="login-page">
        <div className="login-page__prefs">
          <PreferencesControls />
        </div>
        <GlassCard className="login-page__card">
          <h1 className="page-title">{t('auth.welcomeBack')}</h1>
          <p className="page-subtitle">{t('auth.signInSubtitle')}</p>

          <form className="login-page__form" onSubmit={handleSubmit(onSubmit)}>
            <GlassInput
              label={t('common.login')}
              {...register('login')}
              error={errors.login?.message}
              autoComplete="username"
            />
            <GlassInput
              label={t('common.password')}
              showPasswordToggle
              passwordToggleLabels={{
                show: t('auth.showPassword'),
                hide: t('auth.hidePassword'),
              }}
              {...register('password')}
              error={errors.password?.message}
              autoComplete="current-password"
            />

            {error && <p className="field-error login-page__error">{error}</p>}

            <GlassButton type="submit" variant="primary" disabled={isSubmitting} className="login-page__submit">
              {isSubmitting ? t('auth.signingIn') : t('auth.signIn')}
            </GlassButton>
            </form>
        </GlassCard>
      </div>
    </GlassLayout>
  );
}
