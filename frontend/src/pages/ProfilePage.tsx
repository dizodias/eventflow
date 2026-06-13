import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { fetchProfile, updatePassword, updateProfile, updateProfilePicture } from '../api/meApi';
import { getApiErrorMessage } from '../api/client';
import type { Profile } from '../types';
import { GlassLayout } from '../components/GlassLayout';
import { GlassCard } from '../components/GlassCard';
import { GlassInput } from '../components/GlassInput';
import { GlassButton } from '../components/GlassButton';
import { PageHeader } from '../components/PageHeader';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { useToast } from '../components/ToastProvider';
import { useAuthStore } from '../store/authStore';
import './FormPage.css';
import './ProfilePage.css';

const MAX_PICTURE_SIZE_BYTES = 350_000;

const createProfileSchema = (t: TFunction) => z.object({
  name: z.string().min(1, t('validation.nameRequired')),
  email: z.string().min(1, t('validation.emailRequired')).email(t('validation.emailInvalid')),
});

const createPasswordSchema = (t: TFunction) => z.object({
  currentPassword: z.string().min(1, t('validation.currentPasswordRequired')),
  newPassword: z.string().min(6, t('validation.newPasswordMin')),
  confirmPassword: z.string().min(1, t('validation.confirmPasswordRequired')),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: t('validation.passwordsMustMatch'),
  path: ['confirmPassword'],
});

type ProfileForm = z.infer<ReturnType<typeof createProfileSchema>>;
type PasswordForm = z.infer<ReturnType<typeof createPasswordSchema>>;

function getInitials(name: string | null | undefined, login: string): string {
  const source = name?.trim() || login;
  const parts = source.split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return source.slice(0, 2).toUpperCase();
}

export function ProfilePage() {
  const { t } = useTranslation();
  const { showToast } = useToast();
  const setDisplayName = useAuthStore((s) => s.setDisplayName);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploadingPicture, setUploadingPicture] = useState(false);

  const profileSchema = useMemo(() => createProfileSchema(t), [t]);
  const passwordSchema = useMemo(() => createPasswordSchema(t), [t]);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    reset: resetProfile,
    formState: { errors: profileErrors, isSubmitting: isProfileSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: '', email: '' },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPassword,
    formState: { errors: passwordErrors, isSubmitting: isPasswordSubmitting },
  } = useForm<PasswordForm>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  useEffect(() => {
    fetchProfile()
      .then((data) => {
        setProfile(data);
        setDisplayName(data.name ?? null);
        resetProfile({
          name: data.name ?? '',
          email: data.email ?? '',
        });
      })
      .catch((error) => showToast(getApiErrorMessage(error, t), 'error'))
      .finally(() => setLoading(false));
  }, [resetProfile, showToast, t]);

  const onProfileSubmit = async (data: ProfileForm) => {
    try {
      const updatedProfile = await updateProfile(data);
      setProfile(updatedProfile);
      setDisplayName(updatedProfile.name ?? null);
      resetProfile({
        name: updatedProfile.name ?? '',
        email: updatedProfile.email ?? '',
      });
      showToast(t('profile.updatedSuccess'));
    } catch (error) {
      showToast(getApiErrorMessage(error, t), 'error');
    }
  };

  const onPasswordSubmit = async (data: PasswordForm) => {
    try {
      await updatePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      resetPassword();
      showToast(t('profile.passwordUpdatedSuccess'));
    } catch (error) {
      showToast(getApiErrorMessage(error, t), 'error');
    }
  };

  const handlePictureSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      showToast(t('profile.invalidPictureFormat'), 'error');
      return;
    }

    if (file.size > MAX_PICTURE_SIZE_BYTES) {
      showToast(t('profile.pictureTooLarge'), 'error');
      return;
    }

    setUploadingPicture(true);

    try {
      const dataUrl = await readFileAsDataUrl(file);
      const updatedProfile = await updateProfilePicture(dataUrl);
      setProfile(updatedProfile);
      showToast(t('profile.pictureUpdatedSuccess'));
    } catch (error) {
      showToast(getApiErrorMessage(error, t), 'error');
    } finally {
      setUploadingPicture(false);
    }
  };

  const handleRemovePicture = async () => {
    setUploadingPicture(true);

    try {
      const updatedProfile = await updateProfilePicture(null);
      setProfile(updatedProfile);
      showToast(t('profile.pictureRemovedSuccess'));
    } catch (error) {
      showToast(getApiErrorMessage(error, t), 'error');
    } finally {
      setUploadingPicture(false);
    }
  };

  if (loading) {
    return (
      <GlassLayout>
        <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />
        <LoadingSkeleton rows={4} />
      </GlassLayout>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <GlassLayout>
      <PageHeader title={t('profile.title')} subtitle={t('profile.subtitle')} />

      <div className="profile-page">
        <GlassCard className="profile-page__avatar-card">
          <div className="profile-page__avatar-section">
            <div className="profile-page__avatar">
              {profile.profilePicture ? (
                <img src={profile.profilePicture} alt={profile.name ?? profile.login} />
              ) : (
                <span>{getInitials(profile.name, profile.login)}</span>
              )}
            </div>

            <div className="profile-page__avatar-info">
              <h2>{profile.name ?? profile.login}</h2>
              <p>{profile.email ?? profile.login}</p>
              <span className="badge">{profile.role}</span>
            </div>
          </div>

          <div className="profile-page__avatar-actions">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="profile-page__file-input"
              onChange={handlePictureSelect}
            />
            <GlassButton
              type="button"
              variant="primary"
              disabled={uploadingPicture}
              onClick={() => fileInputRef.current?.click()}
            >
              {uploadingPicture ? t('common.processing') : t('profile.changePicture')}
            </GlassButton>
            {profile.profilePicture && (
              <GlassButton
                type="button"
                disabled={uploadingPicture}
                onClick={handleRemovePicture}
              >
                {t('profile.removePicture')}
              </GlassButton>
            )}
          </div>
        </GlassCard>

        <GlassCard className="form-page profile-page__section">
          <h3 className="profile-page__section-title">{t('profile.personalInfo')}</h3>
          <form className="form-page__form" onSubmit={handleProfileSubmit(onProfileSubmit)}>
            <GlassInput
              label={t('common.name')}
              {...registerProfile('name')}
              error={profileErrors.name?.message}
            />
            <GlassInput
              label={t('common.email')}
              type="email"
              {...registerProfile('email')}
              error={profileErrors.email?.message}
            />
            <GlassInput
              label={t('common.login')}
              value={profile.login}
              readOnly
              disabled
            />
            <div className="form-page__actions">
              <GlassButton type="submit" variant="primary" disabled={isProfileSubmitting}>
                {isProfileSubmitting ? t('common.saving') : t('profile.saveProfile')}
              </GlassButton>
            </div>
          </form>
        </GlassCard>

        <GlassCard className="form-page profile-page__section">
          <h3 className="profile-page__section-title">{t('profile.changePassword')}</h3>
          <form className="form-page__form" onSubmit={handlePasswordSubmit(onPasswordSubmit)}>
            <GlassInput
              label={t('profile.currentPassword')}
              type="password"
              showPasswordToggle
              passwordToggleLabels={{
                show: t('auth.showPassword'),
                hide: t('auth.hidePassword'),
              }}
              {...registerPassword('currentPassword')}
              error={passwordErrors.currentPassword?.message}
              autoComplete="current-password"
            />
            <GlassInput
              label={t('profile.newPassword')}
              type="password"
              showPasswordToggle
              passwordToggleLabels={{
                show: t('auth.showPassword'),
                hide: t('auth.hidePassword'),
              }}
              {...registerPassword('newPassword')}
              error={passwordErrors.newPassword?.message}
              autoComplete="new-password"
            />
            <GlassInput
              label={t('profile.confirmPassword')}
              type="password"
              showPasswordToggle
              passwordToggleLabels={{
                show: t('auth.showPassword'),
                hide: t('auth.hidePassword'),
              }}
              {...registerPassword('confirmPassword')}
              error={passwordErrors.confirmPassword?.message}
              autoComplete="new-password"
            />
            <div className="form-page__actions">
              <GlassButton type="submit" variant="primary" disabled={isPasswordSubmitting}>
                {isPasswordSubmitting ? t('common.saving') : t('profile.updatePassword')}
              </GlassButton>
            </div>
          </form>
        </GlassCard>
      </div>
    </GlassLayout>
  );
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
