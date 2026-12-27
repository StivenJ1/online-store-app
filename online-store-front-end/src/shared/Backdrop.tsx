import type { ReactNode } from 'react';

interface Props {
  title: string;
  back: ReactNode;
  children: ReactNode;
}

export default function Backdrop({ title, back, children }: Props) {
  return (
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-10 flex flex-col bg-indigo-700">
      <div className="mx-auto w-full max-w-md p-4 text-white">{back}</div>
      <div className="mx-auto min-h-0 w-full max-w-md flex-1 overflow-y-auto rounded-t-2xl bg-white p-4">
        <h2 className="mb-4 text-lg font-bold">{title}</h2>
        {children}
      </div>
    </div>
  );
}