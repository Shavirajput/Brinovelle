import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordInputProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
}

export function PasswordInput({
  id,
  label,
  value,
  onChange,
  error,
  placeholder = 'Enter your password',
  autoComplete = 'current-password',
  required = true,
  hint,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ');

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block text-xs tracking-[0.12em] uppercase text-[#191719]"
      >
        {label}{' '}
        {required && (
          <span aria-hidden="true" className="text-[#5A1F2B]">
            *
          </span>
        )}
      </label>

      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className="w-full h-11 bg-[#F6F1EA] border border-[#B8AA9D] pl-3.5 pr-11 text-sm text-[#191719] placeholder:text-[#524B4C]/60 focus:border-[#5A1F2B] focus:outline-none"
        />

        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center text-[#524B4C] hover:text-[#191719] transition-colors cursor-pointer"
        >
          {visible ? (
            <EyeOff className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Eye className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>

      {hint && (
        <p id={hintId} className="text-[11px] text-[#524B4C]">
          {hint}
        </p>
      )}

      {error && (
        <p id={errorId} role="alert" className="text-xs text-[#5A1F2B]">
          {error}
        </p>
      )}
    </div>
  );
}
