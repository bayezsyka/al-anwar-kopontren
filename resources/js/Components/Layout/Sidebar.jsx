import { Link } from '@inertiajs/react';
import {
    LogOut,
    Menu,
    Moon,
    Sun,
    User,
    X,
} from 'lucide-react';
import { useState } from 'react';

export default function Sidebar({
    open,
    onClose,
    collapsed = false,
    onToggleCollapse,
    groups = [],
    brandName = 'Kopontren Al-Anwar',
    homeHref = '/',
    user,
    isDark = false,
    onToggleTheme,
    onLogout,
}) {
    const [isHovered, setIsHovered] = useState(false);
    const [collapsedGroups, setCollapsedGroups] = useState({});

    const visuallyCollapsed = collapsed && !isHovered;

    const toggleGroup = (title) => {
        setCollapsedGroups((prev) => ({
            ...prev,
            [title]: !prev[title],
        }));
    };

    return (
        <>
            {/* Backdrop Layar Sentuh / Mobile */}
            <div
                aria-hidden="true"
                onClick={onClose}
                className={`no-print fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm transition-opacity lg:hidden ${
                    open ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
            />

            {/* Kontainer Sidebar Fixed */}
            <aside
                onMouseEnter={() => collapsed && setIsHovered(true)}
                onMouseLeave={() => collapsed && setIsHovered(false)}
                className={`no-print fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white text-slate-900 transition-all duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 lg:translate-x-0 ${
                    open ? 'translate-x-0 shadow-xl' : '-translate-x-full'
                } ${visuallyCollapsed ? 'w-16' : 'w-64'} ${
                    collapsed && isHovered ? 'shadow-2xl' : ''
                }`}
            >
                {/* 1. Header / Logo Brand & Tombol Toggle (Dead-Center x=32px saat ciut) */}
                <div className="flex h-14 shrink-0 items-center border-b border-slate-200 px-2 dark:border-slate-800">
                    <div className="flex h-full w-full items-center">
                        <Link
                            href={homeHref}
                            onClick={onClose}
                            className={`flex items-center gap-2 overflow-hidden whitespace-nowrap text-base font-bold tracking-tight text-slate-900 transition-all duration-300 ease-in-out dark:text-white ${
                                visuallyCollapsed
                                    ? 'pointer-events-none max-w-0 pl-0 opacity-0'
                                    : 'max-w-[184px] pl-2 opacity-100'
                            }`}
                        >
                            <img
                                src="/images/logo.webp"
                                alt={brandName}
                                className="h-7 w-7 shrink-0 object-contain"
                            />
                            <span className="truncate">{brandName}</span>
                        </Link>

                        <div
                            className={`flex items-center ${
                                visuallyCollapsed ? 'w-12 justify-center' : 'ml-auto'
                            }`}
                        >
                            <button
                                type="button"
                                onClick={onToggleCollapse}
                                className="hidden h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:flex"
                                title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
                                aria-label={
                                    collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'
                                }
                            >
                                <Menu className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
                                aria-label="Tutup navigasi"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* 2. Daftar Navigasi Mandiri */}
                <div className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden px-2 py-2.5">
                    <nav className="space-y-2.5">
                        {groups.map((group) => {
                            const groupTertutup = Boolean(collapsedGroups[group.title]);

                            return (
                                <section key={group.title}>
                                    <button
                                        type="button"
                                        onClick={() => toggleGroup(group.title)}
                                        className="mb-0.5 flex h-5 w-full items-center px-2 text-left text-[11px] font-semibold text-slate-500 transition hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                                    >
                                        <span
                                            className={`overflow-hidden whitespace-nowrap transition-all duration-300 ease-in-out ${
                                                visuallyCollapsed
                                                    ? 'pointer-events-none max-w-0 opacity-0'
                                                    : 'max-w-[160px] opacity-100'
                                            }`}
                                        >
                                            {group.title}
                                        </span>
                                        {!visuallyCollapsed && (
                                            <span className="ml-auto text-xs text-slate-400">
                                                {groupTertutup ? '+' : '−'}
                                            </span>
                                        )}
                                    </button>

                                    {!groupTertutup && (
                                        <div className="space-y-0.5">
                                            {group.items.map((item) => {
                                                const Ikon = item.ikon;
                                                return (
                                                    <Link
                                                        key={item.label}
                                                        href={item.href}
                                                        onClick={onClose}
                                                        className={`group relative flex h-9 items-center rounded-xl transition ${
                                                            item.aktif
                                                                ? 'bg-emerald-700 text-white shadow-sm'
                                                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                                                        }`}
                                                        title={
                                                            visuallyCollapsed
                                                                ? item.label
                                                                : undefined
                                                        }
                                                    >
                                                        {/* Slot Ikon Tetap (48px, titik tengah x=32px) */}
                                                        <span className="flex h-9 w-12 shrink-0 items-center justify-center">
                                                            <Ikon className="h-[17px] w-[17px]" />
                                                        </span>

                                                        {/* Label Teks Mengembang Mulus */}
                                                        <span
                                                            className={`overflow-hidden whitespace-nowrap pr-2.5 text-sm font-medium transition-all duration-300 ease-in-out ${
                                                                visuallyCollapsed
                                                                    ? 'pointer-events-none max-w-0 opacity-0'
                                                                    : 'max-w-[160px] opacity-100'
                                                            }`}
                                                        >
                                                            {item.label}
                                                        </span>
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    )}
                                </section>
                            );
                        })}
                    </nav>
                </div>

                {/* 3. Footer Utilitas Terpadu */}
                <div className="shrink-0 space-y-1 border-t border-slate-200 bg-slate-50/80 p-2 dark:border-slate-800 dark:bg-slate-900/80">
                    {/* Profil Pengguna */}
                    <Link
                        href={route('profile.edit')}
                        onClick={onClose}
                        className="flex h-9 items-center rounded-xl border border-slate-200 bg-white transition hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-800/80"
                        title={
                            visuallyCollapsed
                                ? user?.name || 'Profil Akun'
                                : undefined
                        }
                    >
                        <span className="flex h-9 w-12 shrink-0 items-center justify-center text-slate-600 dark:text-slate-300">
                            <User className="h-[17px] w-[17px]" />
                        </span>
                        <div
                            className={`flex flex-col justify-center overflow-hidden whitespace-nowrap pr-2.5 text-left transition-all duration-300 ease-in-out ${
                                visuallyCollapsed
                                    ? 'pointer-events-none max-w-0 opacity-0'
                                    : 'max-w-[160px] opacity-100'
                            }`}
                        >
                            <span className="truncate text-xs font-semibold leading-tight text-slate-900 dark:text-slate-100">
                                {user?.name || 'Pengguna'}
                            </span>
                            <span className="truncate text-[10px] leading-tight text-slate-500 dark:text-slate-400">
                                {user?.peran === 'admin' ? 'Administrator' : 'Kasir'}
                            </span>
                        </div>
                    </Link>

                    {/* Sakelar Tema Gelap / Terang */}
                    <button
                        type="button"
                        onClick={onToggleTheme}
                        className="flex h-9 w-full items-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:border-emerald-600 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
                        title={
                            visuallyCollapsed
                                ? isDark
                                    ? 'Mode Terang'
                                    : 'Mode Gelap'
                                : undefined
                        }
                    >
                        <span className="flex h-9 w-12 shrink-0 items-center justify-center">
                            {isDark ? (
                                <Sun className="h-4 w-4" />
                            ) : (
                                <Moon className="h-4 w-4" />
                            )}
                        </span>
                        <span
                            className={`overflow-hidden whitespace-nowrap pr-2.5 text-xs font-semibold transition-all duration-300 ease-in-out ${
                                visuallyCollapsed
                                    ? 'pointer-events-none max-w-0 opacity-0'
                                    : 'max-w-[160px] opacity-100'
                            }`}
                        >
                            {isDark ? 'Mode Terang' : 'Mode Gelap'}
                        </span>
                    </button>

                    {/* Tombol Keluar / Logout */}
                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex h-9 w-full items-center rounded-xl border border-rose-200 bg-white text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white dark:border-rose-900/60 dark:bg-slate-800/80 dark:text-rose-400 dark:hover:bg-rose-700 dark:hover:text-white"
                        title={visuallyCollapsed ? 'Keluar' : undefined}
                    >
                        <span className="flex h-9 w-12 shrink-0 items-center justify-center">
                            <LogOut className="h-4 w-4" />
                        </span>
                        <span
                            className={`overflow-hidden whitespace-nowrap pr-2.5 transition-all duration-300 ease-in-out ${
                                visuallyCollapsed
                                    ? 'pointer-events-none max-w-0 opacity-0'
                                    : 'max-w-[160px] opacity-100'
                            }`}
                        >
                            Keluar
                        </span>
                    </button>
                </div>
            </aside>
        </>
    );
}
