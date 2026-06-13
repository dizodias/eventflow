import type { TextareaHTMLAttributes } from 'react';

interface GlassTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function GlassTextarea({ label, error, id, className = '', ...props }: GlassTextareaProps) {
  const inputId = id ?? props.name;

  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={inputId} className="field-label">{label}</label>
      <textarea id={inputId} className="glass-textarea" {...props} />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
