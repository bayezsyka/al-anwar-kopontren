import { Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowLeft,
    CheckCircle2,
    CreditCard,
    LogOut,
    Moon,
    ShoppingBag,
    Sun,
} from 'lucide-react';
import { useState } from 'react';

export default function KasirLayout({ children }) {
    const { auth, pengaturanKoperasi, flash } = usePage().props;
    const user = auth?.user;
    const adalahAdmin = user?.peran === 'admin';

    const [isDark, setIsDark] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.localStorage.getItem('kopontren.tema.gelap') === 'true';
        }
        return false;
    });

    const toggleTheme = () => {
        setIsDark((prev) => {
            const next = !prev;
            if (typeof window !== 'undefined') {
                window.localStorage.setItem('kopontren.tema.gelap', String(next));
                document.documentElement.classList.toggle('dark', next);
            }
            return next;
        });
    };

    const keluar = () => {
        router.post(route('logout'));
    };

    return (
        <div className="flex min-h-screen flex-col overflow-x-clip bg-[#f8faf9] text-slate-900 antialiased transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
            <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
                <div className="flex h-14 items-center justify-between gap-2 px-3 sm:px-6">
                    <div className="flex min-w-0 items-center gap-2 sm:gap-4">
                        <div className="flex items-center gap-2">
                            <img
                                src="/images/logo.webp"
                                alt={pengaturanKoperasi?.nama_koperasi || 'Kopontren Al-Anwar'}
                                className="h-7 w-7 shrink-0 object-contain"
                            />
                            <div className="hidden truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white sm:block sm:text-base">
                                {pengaturanKoperasi?.nama_koperasi || 'Kopontren Al-Anwar'}
                            </div>
                        </div>

                        <nav className="flex items-center gap-1">
                            <Link
                                href={route('kasir.index')}
                                className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                                    route().current('kasir.*')
                                        ? 'bg-emerald-700 text-white'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                                }`}
                            >
                                <ShoppingBag className="h-4 w-4 shrink-0" />
                                <span>Kasir</span>
                            </Link>

                            <Link
                                href={route('pembayaran.index')}
                                className={`inline-flex h-10 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition sm:px-3 sm:text-sm ${
                                    route().current('pembayaran.*')
                                        ? 'bg-emerald-700 text-white'
                                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                                }`}
                            >
                                <CreditCard className="h-4 w-4 shrink-0" />
                                <span>Riwayat</span>
                            </Link>
                        </nav>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                        {adalahAdmin && (
                            <Link
                                href={route('dashboard')}
                                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:px-3"
                                title="Kembali ke Dashboard Admin"
                            >
                                <ArrowLeft className="h-4 w-4 shrink-0" />
                                <span className="hidden sm:inline">Admin</span>
                            </Link>
                        )}

                        <div className="hidden items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 md:flex">
                            <span className="font-semibold">{user?.name}</span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-500 dark:text-slate-400">
                                {adalahAdmin ? 'Administrator' : 'Kasir'}
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={toggleTheme}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                            title={isDark ? 'Mode Terang' : 'Mode Gelap'}
                            aria-label={isDark ? 'Mode Terang' : 'Mode Gelap'}
                        >
                            {isDark ? (
                                <Sun className="h-4 w-4" />
                            ) : (
                                <Moon className="h-4 w-4" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={keluar}
                            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-2.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white dark:border-rose-900/60 dark:bg-slate-800 dark:text-rose-400 sm:px-3"
                            title="Keluar"
                            aria-label="Keluar"
                        >
                            <LogOut className="h-4 w-4 shrink-0" />
                            <span className="hidden sm:inline">Keluar</span>
                        </button>
                    </div>
                </div>
            </header>

            <main className="min-w-0 flex-1 px-3 py-3 sm:px-6 sm:py-4">
                {flash?.sukses && (
                    <div className="no-print mb-3 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/60 dark:text-emerald-300 sm:text-sm">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>{flash.sukses}</span>
                    </div>
                )}
                {flash?.error && (
                    <div className="no-print mb-3 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/60 dark:text-rose-300 sm:text-sm">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        <span>{flash.error}</span>
                    </div>
                )}

                {children}
            </main>
        </div>
    );
}
