import type { InputHTMLAttributes, ReactNode } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
  suffix?: ReactNode;
}

export default function TextField({ label, error, suffix, ...input }: Props) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
      {label}
      <span className="relative block">
        <input
          {...input}
          aria-label={label}
          aria-invalid={Boolean(error)}
          className={`min-h-11 w-full rounded-lg border border-gray-300 pl-3 text-base font-normal aria-invalid:border-red-600 ${
            suffix ? 'pr-16' : 'pr-3'
          }`}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
            {suffix}
          </span>
        )}
      </span>
      {error && <span className="font-normal text-red-600">{error}</span>}
    </label>
  );
}