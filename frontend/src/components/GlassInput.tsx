import { useState, type InputHTMLAttributes } from 'react';

interface PasswordToggleLabels {
  show: string;
  hide: string;
}

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  showPasswordToggle?: boolean;
  passwordToggleLabels?: PasswordToggleLabels;
}

function EyeIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <line x1="2" x2="22" y1="2" y2="22" />
    </svg>
  );
}

export function GlassInput({
  label,
  error,
  id,
  className = '',
  type,
  showPasswordToggle = false,
  passwordToggleLabels,
  ...props
}: GlassInputProps) {
  const inputId = id ?? props.name;
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const resolvedType = showPasswordToggle
    ? (isPasswordVisible ? 'text' : 'password')
    : type;

  return (
    <div className={`form-field ${className}`}>
      <label htmlFor={inputId} className="field-label">{label}</label>
      {showPasswordToggle ? (
        <div className="glass-input-wrapper">
          <input
            id={inputId}
            className="glass-input glass-input--with-toggle"
            type={resolvedType}
            {...props}
          />
          <button
            type="button"
            className="glass-input-toggle"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            aria-label={isPasswordVisible ? passwordToggleLabels?.hide : passwordToggleLabels?.show}
            aria-pressed={isPasswordVisible}
          >
            {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
          </button>
        </div>
      ) : (
        <input id={inputId} className="glass-input" type={type} {...props} />
      )}
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
