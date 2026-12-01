import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    formatRupiah,
    formatWaktu,
    labelMetodePembayaran,
} from '@/lib/format';
import { Head, Link, router } from '@inertiajs/react';
import { Download, Printer } from 'lucide-react';
import { useState } from 'react';

const daftarPeriode = [
    { nilai: 'harian', label: 'Harian' },
    { nilai: 'mingguan', label: 'Mingguan' },
    { nilai: 'bulanan', label: 'Bulanan' },
    { nilai: 'kustom', label: 'Periode Kustom' },
];

export default function LaporanIndex({
    ringkasan,
    perMetode = [],
    produkTerlaris = [],
    daftarPenjualan,
    filter,
}) {
    const [periode, setPeriode] = useState(filter.periode || 'harian');
    const [tanggalMulai, setTanggalMulai] = useState(filter.tanggal_mulai || '');
    const [tanggalSelesai, setTanggalSelesai] = useState(filter.tanggal_selesai || '');

    const ubahPeriode = (nilaiBaru) => {
        setPeriode(nilaiBaru);
        if (nilaiBaru !== 'kustom') {
            router.get(
                route('laporan.index'),
                { periode: nilaiBaru },
                { preserveState: true, replace: true },
            );
        }
    };

    const terapkanKustom = (e) => {
        e.preventDefault();
        router.get(
            route('laporan.index'),
            {
                periode: 'kustom',
                tanggal_mulai: tanggalMulai,
                tanggal_selesai: tanggalSelesai,
            },
            { preserveState: true, replace: true },
        );
    };

    const urlEkspor = route('laporan.ekspor', {
        periode,
        tanggal_mulai: tanggalMulai,
        tanggal_selesai: tanggalSelesai,
    });

    return (
        <AuthenticatedLayout
            judul="Laporan Penjualan"
            aksiKanan={
                <a
                    href={urlEkspor}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                    <Download className="h-4 w-4" />
                    Ekspor CSV
                </a>
            }
        >
            <Head title="Laporan Penjualan" />

            {/* Pilihan Periode */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:mb-5 sm:p-4">
                <div className="flex flex-wrap gap-2">
                    {daftarPeriode.map((item) => (
                        <button
                            key={item.nilai}
                            type="button"
                            onClick={() => ubahPeriode(item.nilai)}
                            className={`min-h-[38px] rounded-lg border px-3 py-1.5 text-xs font-medium transition sm:min-h-[40px] sm:px-3.5 sm:text-sm ${
                                periode === item.nilai
                                    ? 'border-emerald-700 bg-emerald-700 text-white'
                                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>

                {periode === 'kustom' && (
                    <form
                        onSubmit={terapkanKustom}
                        className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center"
                    >
                        <input
                            type="date"
                            value={tanggalMulai}
                            onChange={(e) => setTanggalMulai(e.target.value)}
                            className="min-h-[40px] w-full rounded-lg text-sm sm:w-auto"
                        />
                        <span className="hidden text-sm text-slate-500 dark:text-slate-400 sm:inline">
                            s/d
                        </span>
                        <input
                            type="date"
                            value={tanggalSelesai}
                            onChange={(e) => setTanggalSelesai(e.target.value)}
                            className="min-h-[40px] w-full rounded-lg text-sm sm:w-auto"
                        />
                        <button
                            type="submit"
                            className="min-h-[40px] w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-emerald-700 dark:hover:bg-emerald-800 sm:w-auto"
                        >
                            Tampilkan
                        </button>
                    </form>
                )}
            </div>

            {/* Ringkasan Angka */}
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Total Transaksi
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-slate-900 dark:text-white sm:text-2xl">
                        {ringkasan.total_transaksi}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Total Omzet
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-slate-900 dark:text-white sm:text-2xl">
                        {formatRupiah(ringkasan.total_omzet)}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Total HPP
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-slate-700 dark:text-slate-300 sm:text-2xl">
                        {formatRupiah(ringkasan.total_hpp)}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Laba Kotor
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400 sm:text-2xl">
                        {formatRupiah(ringkasan.laba_kotor)}
                    </div>
                </div>
            </div>

            <div className="mt-5 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-12">
                {/* Per Metode Pembayaran */}
                <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5 lg:col-span-5">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        Ringkasan Per Metode Pembayaran
                    </h2>
                    <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                        {perMetode.length === 0 ? (
                            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                Belum ada transaksi lunas pada periode ini.
                            </div>
                        ) : (
                            perMetode.map((m) => (
                                <div
                                    key={m.metode}
                                    className="flex items-center justify-between gap-2 py-3 text-sm"
                                >
                                    <div className="min-w-0">
                                        <div className="font-medium text-slate-900 dark:text-slate-100">
                                            {labelMetodePembayaran(m.metode)}
                                        </div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                            {m.jumlah_transaksi} transaksi
                                        </div>
                                    </div>
                                    <div className="shrink-0 font-semibold tabular-nums text-slate-900 dark:text-white">
                                        {formatRupiah(m.total)}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                {/* Produk Terlaris */}
                <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5 lg:col-span-7">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        Produk Terlaris
                    </h2>
                    <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                        {produkTerlaris.length === 0 ? (
                            <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                Belum ada data produk terjual.
                            </div>
                        ) : (
                            produkTerlaris.map((p, idx) => (
                                <div
                                    key={`${p.produk_id}-${idx}`}
                                    className="flex items-center justify-between gap-3 py-2.5 text-sm"
                                >
                                    <div className="min-w-0">
                                        <div className="truncate font-medium text-slate-900 dark:text-slate-100">
                                            {p.nama_produk}
                                        </div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                            Terjual {p.total_terjual} {p.satuan_produk}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <div className="font-semibold tabular-nums text-slate-900 dark:text-white">
                                            {formatRupiah(p.total_penjualan)}
                                        </div>
                                        <div className="text-xs text-emerald-700 dark:text-emerald-400">
                                            Laba {formatRupiah(p.total_laba)}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>

            {/* Tabel Rincian Transaksi */}
            <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 sm:mt-6">
                <div className="border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5 sm:py-4">
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white sm:text-base">
                        Rincian Transaksi Periode {filter.tanggal_mulai} s/d{' '}
                        {filter.tanggal_selesai}
                    </h2>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                    {daftarPenjualan.data.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            Tidak ada transaksi pada rentang tanggal ini.
                        </div>
                    ) : (
                        daftarPenjualan.data.map((trx) => (
                            <div key={trx.id} className="space-y-2 p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            {trx.kode_transaksi}
                                        </div>
                                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                            {formatWaktu(trx.waktu_transaksi)} ·{' '}
                                            {trx.kasir?.name || '-'} · {trx.detail_penjualan_count}{' '}
                                            item
                                        </div>
                                    </div>
                                    <Link
                                        href={route('struk.show', trx.id)}
                                        className="inline-flex min-h-[34px] shrink-0 items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                    >
                                        <Printer className="h-3.5 w-3.5" />
                                        Cetak
                                    </Link>
                                </div>
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span className="text-emerald-700 dark:text-emerald-400">
                                        Laba {formatRupiah(trx.total_akhir - trx.total_hpp)}
                                    </span>
                                    <span className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                                        {formatRupiah(trx.total_akhir)}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">Kode</th>
                                <th className="px-4 py-3">Waktu</th>
                                <th className="px-4 py-3">Kasir</th>
                                <th className="px-4 py-3">Metode</th>
                                <th className="px-4 py-3 text-right">Item</th>
                                <th className="px-4 py-3 text-right">Total</th>
                                <th className="px-4 py-3 text-right">Laba Kotor</th>
                                <th className="px-4 py-3 text-right">Struk</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {daftarPenjualan.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                                    >
                                        Tidak ada transaksi pada rentang tanggal ini.
                                    </td>
                                </tr>
                            ) : (
                                daftarPenjualan.data.map((trx) => (
                                    <tr
                                        key={trx.id}
                                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                    >
                                        <td className="px-4 py-3 text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            {trx.kode_transaksi}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                            {formatWaktu(trx.waktu_transaksi)}
                                        </td>
                                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                                            {trx.kasir?.name || '-'}
                                        </td>
                                        <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                                            {labelMetodePembayaran(trx.pembayaran?.metode)}
                                        </td>
                                        <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-300">
                                            {trx.detail_penjualan_count}
                                        </td>
                                        <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                                            {formatRupiah(trx.total_akhir)}
                                        </td>
                                        <td className="px-4 py-3 text-right tabular-nums text-emerald-700 dark:text-emerald-400">
                                            {formatRupiah(trx.total_akhir - trx.total_hpp)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <Link
                                                href={route('struk.show', trx.id)}
                                                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <Printer className="h-3.5 w-3.5" />
                                                Cetak
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            <Pagination links={daftarPenjualan.links} />
        </AuthenticatedLayout>
    );
}
