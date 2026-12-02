import { Menu } from 'lucide-react';

export default function MobileTopbar({ title, roleLabel = 'POS', onMenuClick }) {
    return (
        <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md transition-colors dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
            <div className="flex h-14 items-center justify-between gap-4 px-4 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <button
                        type="button"
                        onClick={onMenuClick}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 transition active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                        aria-label="Buka navigasi"
                    >
                        <Menu className="h-4 w-4" />
                    </button>
                    <img
                        src="/images/logo.webp"
                        alt="Kopontren Al-Anwar"
                        className="h-7 w-7 shrink-0 object-contain"
                    />
                    <div className="flex min-w-0 items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold">{roleLabel}</span>
                        <span>/</span>
                        <span className="truncate font-bold text-slate-900 dark:text-white">
                            {title || 'Dashboard'}
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
}
