import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import KasirLayout from '@/Layouts/KasirLayout';
import {
    formatRupiah,
    formatWaktu,
    infoStatusPembayaran,
    labelMetodePembayaran,
} from '@/lib/format';
import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import { Check, Printer, Search, X } from 'lucide-react';
import { useState } from 'react';

export default function PembayaranIndex({
    daftarPembayaran,
    jumlahMenunggu = 0,
    infoPembayaran = {},
    filter = {},
    daftarMetode = [],
}) {
    const [cari, setCari] = useState(filter.cari || '');
    const [status, setStatus] = useState(filter.status || '');
    const [metode, setMetode] = useState(filter.metode || '');
    const [pembayaranDipilih, setPembayaranDipilih] = useState(null);

    const formKonfirmasi = useForm({
        nomor_referensi: '',
        catatan: '',
    });

    const terapkanFilter = (e) => {
        if (e) e.preventDefault();
        router.get(
            route('pembayaran.index'),
            { cari, status, metode },
            { preserveState: true, replace: true },
        );
    };

    const bukaModalKonfirmasi = (item) => {
        setPembayaranDipilih(item);
        formKonfirmasi.setData({
            nomor_referensi: item.nomor_referensi || '',
            catatan: item.catatan || '',
        });
    };

    const kirimKonfirmasi = (e) => {
        e.preventDefault();
        if (!pembayaranDipilih) return;

        formKonfirmasi.patch(route('pembayaran.konfirmasi', pembayaranDipilih.id), {
            preserveScroll: true,
            onSuccess: () => {
                setPembayaranDipilih(null);
                formKonfirmasi.reset();
            },
        });
    };

    const batalkanPembayaran = (item) => {
        if (
            !window.confirm(
                `Batalkan pembayaran ${item.kode_pembayaran}? Stok transaksi ini akan dikembalikan.`,
            )
        ) {
            return;
        }

        router.patch(
            route('pembayaran.batalkan', item.id),
            { alasan: 'Dibatalkan manual oleh petugas' },
            { preserveScroll: true },
        );
    };

    const { auth } = usePage().props;
    const adalahAdmin = auth?.user?.peran === 'admin';
    const LayoutPembungkus = adalahAdmin ? AuthenticatedLayout : KasirLayout;

    return (
        <LayoutPembungkus {...(adalahAdmin ? { judul: 'Pembayaran' } : {})}>
            <Head title="Pembayaran" />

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
                        placeholder="Cari kode pembayaran / transaksi..."
                        className="min-h-[42px] w-full rounded-lg pl-9 text-sm"
                    />
                </div>

                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                >
                    <option value="">Semua Status</option>
                    <option value="lunas">Lunas</option>
                    <option value="dibatalkan">Dibatalkan</option>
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
                    {daftarPembayaran.data.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            Tidak ada data pembayaran.
                        </div>
                    ) : (
                        daftarPembayaran.data.map((item) => {
                            const st = infoStatusPembayaran(item.status);
                            return (
                                <div key={item.id} className="space-y-2.5 p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                {item.kode_pembayaran}
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                                                {item.penjualan?.kode_transaksi}
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                {formatWaktu(item.created_at)} ·{' '}
                                                {labelMetodePembayaran(item.metode)} · Kasir:{' '}
                                                {item.penjualan?.kasir?.name || '-'}
                                            </div>
                                        </div>
                                        <span
                                            className={`inline-flex shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${st.kelas}`}
                                        >
                                            {st.label}
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                        <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                                            {formatRupiah(item.nominal_tagihan)}
                                        </div>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {item.status === 'menunggu_konfirmasi' && (
                                                <>
                                                    <button
                                                        type="button"
                                                        onClick={() => bukaModalKonfirmasi(item)}
                                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                                                    >
                                                        <Check className="h-3.5 w-3.5" />
                                                        Konfirmasi
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => batalkanPembayaran(item)}
                                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                                    >
                                                        <X className="h-3.5 w-3.5" />
                                                        Batalkan
                                                    </button>
                                                </>
                                            )}
                                            <Link
                                                href={route('struk.show', item.penjualan_id)}
                                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <Printer className="h-3.5 w-3.5" />
                                                Struk
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Tampilan Desktop */}
                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">Kode</th>
                                <th className="px-4 py-3">Transaksi</th>
                                <th className="px-4 py-3">Metode</th>
                                <th className="px-4 py-3">Referensi</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Nominal</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {daftarPembayaran.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                                    >
                                        Tidak ada data pembayaran.
                                    </td>
                                </tr>
                            ) : (
                                daftarPembayaran.data.map((item) => {
                                    const st = infoStatusPembayaran(item.status);
                                    return (
                                        <tr
                                            key={item.id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                    {item.kode_pembayaran}
                                                </div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                                    {formatWaktu(item.created_at)}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="text-xs font-medium text-slate-900 dark:text-slate-100">
                                                    {item.penjualan?.kode_transaksi}
                                                </div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                                    Kasir: {item.penjualan?.kasir?.name || '-'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                                                {labelMetodePembayaran(item.metode)}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                                {item.nomor_referensi || '-'}
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${st.kelas}`}
                                                >
                                                    {st.label}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                                                {formatRupiah(item.nominal_tagihan)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-1.5">
                                                    {item.status === 'menunggu_konfirmasi' && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    bukaModalKonfirmasi(item)
                                                                }
                                                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
                                                            >
                                                                <Check className="h-3.5 w-3.5" />
                                                                Konfirmasi
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    batalkanPembayaran(item)
                                                                }
                                                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                                            >
                                                                <X className="h-3.5 w-3.5" />
                                                                Batalkan
                                                            </button>
                                                        </>
                                                    )}
                                                    <Link
                                                        href={route(
                                                            'struk.show',
                                                            item.penjualan_id,
                                                        )}
                                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                    >
                                                        <Printer className="h-3.5 w-3.5" />
                                                        Struk
                                                    </Link>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={daftarPembayaran.links} />

            {/* Modal Konfirmasi Pembayaran Manual */}
            {pembayaranDipilih && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={kirimKonfirmasi}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                            Konfirmasi Pembayaran {labelMetodePembayaran(pembayaranDipilih.metode)}
                        </h3>

                        <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm dark:border-slate-800 dark:bg-slate-800/50">
                            <div className="flex justify-between">
                                <span className="text-slate-600 dark:text-slate-400">
                                    Kode Pembayaran
                                </span>
                                <span className="font-semibold text-slate-900 dark:text-white">
                                    {pembayaranDipilih.kode_pembayaran}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600 dark:text-slate-400">
                                    Total Tagihan
                                </span>
                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    {formatRupiah(pembayaranDipilih.nominal_tagihan)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-4 space-y-3">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Nomor Referensi / Bukti Mutasi
                                </label>
                                <input
                                    type="text"
                                    value={formKonfirmasi.data.nomor_referensi}
                                    onChange={(e) =>
                                        formKonfirmasi.setData(
                                            'nomor_referensi',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Catatan
                                </label>
                                <input
                                    type="text"
                                    value={formKonfirmasi.data.catatan}
                                    onChange={(e) =>
                                        formKonfirmasi.setData('catatan', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setPembayaranDipilih(null)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={formKonfirmasi.processing}
                                className="min-h-[42px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Konfirmasi Lunas
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </LayoutPembungkus>
    );
}
