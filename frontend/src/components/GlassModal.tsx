import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { GlassButton } from './GlassButton';
import './GlassModal.css';

interface GlassModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
  children?: ReactNode;
}

export function GlassModal({
  isOpen,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  loading = false,
}: GlassModalProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="glass-modal__overlay" onClick={onCancel}>
      <div className="glass-modal glass-panel" onClick={(e) => e.stopPropagation()}>
        <h2 className="glass-modal__title">{title}</h2>
        <p className="glass-modal__message">{message}</p>
        <div className="glass-modal__actions">
          <GlassButton onClick={onCancel} disabled={loading}>{cancelLabel ?? t('common.cancel')}</GlassButton>
          <GlassButton variant="danger" onClick={onConfirm} disabled={loading}>
            {loading ? t('common.processing') : confirmLabel ?? t('common.confirm')}
          </GlassButton>
        </div>
      </div>
    </div>
  );
}
