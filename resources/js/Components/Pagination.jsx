import { Link } from '@inertiajs/react';

export default function Pagination({ links }) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5 sm:justify-end">
            {links.map((link, index) => {
                const labelBersih = link.label
                    .replace('&laquo; Previous', 'Sebelumnya')
                    .replace('Next &raquo;', 'Berikutnya')
                    .replace('&laquo;', '')
                    .replace('&raquo;', '');

                if (!link.url) {
                    return (
                        <span
                            key={index}
                            className="inline-flex min-h-[38px] items-center rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-600"
                        >
                            {labelBersih}
                        </span>
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        preserveScroll
                        className={`inline-flex min-h-[38px] items-center rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                            link.active
                                ? 'border-emerald-700 bg-emerald-700 text-white'
                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                        }`}
                    >
                        {labelBersih}
                    </Link>
                );
            })}
        </div>
    );
}
