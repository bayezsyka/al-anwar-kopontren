import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatWaktu } from '@/lib/format';
import { Head, router } from '@inertiajs/react';
import { Search } from 'lucide-react';
import { useState } from 'react';

export default function AktivitasIndex({
    daftarLog,
    daftarPengguna = [],
    daftarModul = [],
    filter = {},
}) {
    const [cari, setCari] = useState(filter.cari || '');
    const [modul, setModul] = useState(filter.modul || '');
    const [penggunaId, setPenggunaId] = useState(filter.pengguna_id || '');

    const terapkanFilter = (e) => {
        e.preventDefault();
        router.get(
            route('aktivitas.index'),
            { cari, modul, pengguna_id: penggunaId },
            { preserveState: true, replace: true },
        );
    };

    return (
        <AuthenticatedLayout judul="Log Aktivitas">
            <Head title="Log Aktivitas" />

            <form
                onSubmit={terapkanFilter}
                className="mb-4 flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:p-4"
            >
                <div className="relative w-full sm:min-w-[220px] sm:flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                        type="text"
                        value={cari}
                        onChange={(e) => setCari(e.target.value)}
                        placeholder="Cari deskripsi aktivitas atau nama pengguna..."
                        className="min-h-[42px] w-full rounded-lg pl-9 text-sm"
                    />
                </div>

                <select
                    value={modul}
                    onChange={(e) => setModul(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                >
                    <option value="">Semua Modul</option>
                    {daftarModul.map((m) => (
                        <option key={m} value={m}>
                            {m}
                        </option>
                    ))}
                </select>

                <select
                    value={penggunaId}
                    onChange={(e) => setPenggunaId(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                >
                    <option value="">Semua Pengguna</option>
                    {daftarPengguna.map((u) => (
                        <option key={u.id} value={u.id}>
                            {u.name}
                        </option>
                    ))}
                </select>

                <button
                    type="submit"
                    className="min-h-[42px] w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-emerald-700 dark:hover:bg-emerald-800 sm:w-auto"
                >
                    Filter
                </button>
            </form>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                {/* Tampilan Mobile */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                    {daftarLog.data.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            Belum ada catatan aktivitas.
                        </div>
                    ) : (
                        daftarLog.data.map((log) => (
                            <div key={log.id} className="space-y-1.5 p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                            {log.nama_pengguna}
                                        </div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                            {formatWaktu(log.created_at)}
                                            {log.peran_pengguna ? ` · ${log.peran_pengguna}` : ''}
                                        </div>
                                    </div>
                                    <span className="inline-flex shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        {log.modul}
                                    </span>
                                </div>
                                <div className="text-sm text-slate-800 dark:text-slate-200">
                                    {log.deskripsi}
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400 dark:text-slate-500">
                                    <span>{log.aksi}</span>
                                    <span>{log.ip_address || '-'}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Tampilan Desktop */}
                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">Waktu</th>
                                <th className="px-4 py-3">Pengguna</th>
                                <th className="px-4 py-3">Modul</th>
                                <th className="px-4 py-3">Aktivitas</th>
                                <th className="px-4 py-3">IP Address</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {daftarLog.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                                    >
                                        Belum ada catatan aktivitas.
                                    </td>
                                </tr>
                            ) : (
                                daftarLog.data.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                    >
                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                            {formatWaktu(log.created_at)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="font-medium text-slate-900 dark:text-slate-100">
                                                {log.nama_pengguna}
                                            </div>
                                            {log.peran_pengguna && (
                                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                                    {log.peran_pengguna}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                {log.modul}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-800 dark:text-slate-200">
                                            <div>{log.deskripsi}</div>
                                            <div className="text-[11px] text-slate-400 dark:text-slate-500">
                                                {log.aksi}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                                            {log.ip_address || '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={daftarLog.links} />
        </AuthenticatedLayout>
    );
}
