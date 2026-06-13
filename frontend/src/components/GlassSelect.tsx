import type { SelectHTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';

interface GlassSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  placeholder?: string;
  options: { value: string | number; label: string }[];
}

export function GlassSelect({ label, error, options, placeholder, id, className = '', ...props }: GlassSelectProps) {
  const { t } = useTranslation();
  const selectId = id ?? props.name;
  const selectPlaceholder = placeholder ?? t('common.select');

  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={selectId} className="field-label">{label}</label>
      <select id={selectId} className="glass-select" {...props}>
        <option value="">{selectPlaceholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
