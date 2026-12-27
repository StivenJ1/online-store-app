export default function Header() {
  return (
    <header className="sticky top-0 z-5 bg-slate-900 pt-[env(safe-area-inset-top)] text-white">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-500 text-sm font-bold"
        >
          TV
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-lg leading-tight font-bold">TecnoVirtual</h1>
          <p className="truncate text-xs text-slate-300">Accesorios tecnológicos</p>
        </div>
      </div>
    </header>
  );
}