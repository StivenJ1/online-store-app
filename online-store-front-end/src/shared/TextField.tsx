import type { InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function TextField({ label, error, ...input }: Props) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm font-medium">
      {label}
      <input
        {...input}
        aria-label={label}
        aria-invalid={Boolean(error)}
        className="min-h-11 w-full rounded-lg border border-gray-300 px-3 text-base font-normal aria-invalid:border-red-600"
      />
      {error && <span className="font-normal text-red-600">{error}</span>}
    </label>
  );
}