import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import {
    formatRupiah,
    formatWaktu,
    infoStatusPenjualan,
    labelMetodePembayaran,
} from '@/lib/format';
import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowDownRight,
    ArrowUpRight,
    Clock,
    Printer,
    ShoppingBag,
    TrendingUp,
} from 'lucide-react';

export default function Dashboard({
    ringkasan,
    produkStokMenipis = [],
    penjualanTerbaru = [],
    grafik7Hari = [],
}) {
    const maksGrafik = Math.max(...grafik7Hari.map((item) => item.total), 1);

    return (
        <AuthenticatedLayout
            judul="Dashboard"
            aksiKanan={
                <Link
                    href={route('kasir.index')}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                    <ShoppingBag className="h-4 w-4" />
                    Buka Kasir
                </Link>
            }
        >
            <Head title="Dashboard" />

            {/* Ringkasan Utama */}
            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="flex items-center justify-between text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span>Penjualan Hari Ini</span>
                        <TrendingUp className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-slate-900 dark:text-white sm:text-2xl">
                        {formatRupiah(ringkasan.omzet_hari_ini)}
                    </div>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <span>{ringkasan.transaksi_hari_ini} transaksi selesai</span>
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">
                            Laba {formatRupiah(ringkasan.laba_kotor_hari_ini)}
                        </span>
                    </div>
                </div>

                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="flex items-center justify-between text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span>Pemasukan Bulan Ini</span>
                        <ArrowUpRight className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-slate-900 dark:text-white sm:text-2xl">
                        {formatRupiah(ringkasan.pemasukan_bulan_ini)}
                    </div>
                    <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        <Link
                            href={route('keuangan.index')}
                            className="font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                            Lihat buku kas
                        </Link>
                    </div>
                </div>

                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="flex items-center justify-between text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span>Pengeluaran Bulan Ini</span>
                        <ArrowDownRight className="h-4 w-4 text-rose-600 dark:text-rose-400" />
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-slate-900 dark:text-white sm:text-2xl">
                        {formatRupiah(ringkasan.pengeluaran_bulan_ini)}
                    </div>
                    <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        <Link
                            href={route('keuangan.index')}
                            className="font-medium text-slate-700 hover:underline dark:text-slate-300"
                        >
                            Catat pengeluaran
                        </Link>
                    </div>
                </div>

                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="flex items-center justify-between text-sm font-medium text-slate-500 dark:text-slate-400">
                        <span>Perlu Perhatian</span>
                        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div className="mt-2 flex items-baseline gap-4">
                        <div>
                            <div className="text-xl font-semibold tabular-nums text-slate-900 dark:text-white sm:text-2xl">
                                {ringkasan.jumlah_stok_menipis}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                                Stok menipis
                            </div>
                        </div>
                        <div className="h-8 w-px bg-slate-200 dark:bg-slate-800" />
                        <div>
                            <div className="text-2xl font-semibold tabular-nums text-amber-700 dark:text-amber-400">
                                {ringkasan.batch_kedaluwarsa_dekat ?? 0}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                                Batch ≤ 30 hari
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mt-5 grid gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-12">
                {/* Grafik Penjualan 7 Hari */}
                <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5 lg:col-span-7">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                            Omzet 7 Hari Terakhir
                        </h2>
                        <Link
                            href={route('laporan.index')}
                            className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                            Laporan Lengkap
                        </Link>
                    </div>

                    <div
                        className="mt-4 grid grid-cols-7 items-end gap-1.5 pt-4 sm:mt-6 sm:gap-3"
                        style={{ height: '210px' }}
                    >
                        {grafik7Hari.map((hari) => {
                            const tinggiPersen = Math.max(
                                Math.round((hari.total / maksGrafik) * 100),
                                hari.total > 0 ? 8 : 3,
                            );

                            return (
                                <div
                                    key={hari.iso}
                                    className="flex h-full min-w-0 flex-col items-center justify-end gap-1.5 sm:gap-2"
                                >
                                    <div className="w-full truncate text-center text-[10px] font-medium tabular-nums text-slate-500 dark:text-slate-400 sm:text-[11px]">
                                        {hari.total > 0
                                            ? `${Math.round(hari.total / 1000)}rb`
                                            : '0'}
                                    </div>
                                    <div className="flex w-full flex-1 items-end justify-center">
                                        <div
                                            className={`w-full max-w-[40px] rounded-t-md transition-all ${
                                                hari.total > 0
                                                    ? 'bg-emerald-700 dark:bg-emerald-500'
                                                    : 'bg-slate-200 dark:bg-slate-800'
                                            }`}
                                            style={{ height: `${tinggiPersen}%` }}
                                            title={`${hari.tanggal}: ${formatRupiah(hari.total)}`}
                                        />
                                    </div>
                                    <div className="truncate text-[10px] font-medium text-slate-600 dark:text-slate-400 sm:text-xs">
                                        {hari.tanggal}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Daftar Stok Menipis */}
                <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5 lg:col-span-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                            Stok Menipis
                        </h2>
                        <Link
                            href={route('inventaris.index')}
                            className="text-sm font-medium text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                            Kelola Stok
                        </Link>
                    </div>

                    {produkStokMenipis.length === 0 ? (
                        <div className="py-12 text-center text-sm text-slate-500 dark:text-slate-400">
                            Seluruh produk berada di atas batas minimum.
                        </div>
                    ) : (
                        <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                            {produkStokMenipis.map((produk) => (
                                <div
                                    key={produk.id}
                                    className="flex items-center justify-between gap-3 py-2.5"
                                >
                                    <div className="min-w-0">
                                        <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                            {produk.nama}
                                        </div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                            {produk.kategori?.nama} · Min {produk.stok_minimum}{' '}
                                            {produk.satuan?.singkatan}
                                        </div>
                                    </div>
                                    <span
                                        className={`shrink-0 rounded-md border px-2 py-1 text-xs font-semibold tabular-nums ${
                                            produk.stok === 0
                                                ? 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300'
                                                : 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300'
                                        }`}
                                    >
                                        {produk.stok} {produk.satuan?.singkatan}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Transaksi Terbaru */}
            <section className="mt-5 overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 sm:mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3.5 dark:border-slate-800 sm:px-5 sm:py-4">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        Transaksi Terbaru
                    </h2>
                </div>

                {/* Tampilan Mobile */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                    {penjualanTerbaru.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            Belum ada transaksi tercatat.
                        </div>
                    ) : (
                        penjualanTerbaru.map((trx) => {
                            const infoStatus = infoStatusPenjualan(trx.status);
                            return (
                                <div key={trx.id} className="space-y-2 p-4">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="min-w-0">
                                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                {trx.kode_transaksi}
                                            </div>
                                            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                {formatWaktu(trx.waktu_transaksi)} ·{' '}
                                                {trx.kasir?.name || '-'}
                                            </div>
                                        </div>
                                        <span
                                            className={`inline-flex shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${infoStatus.kelas}`}
                                        >
                                            {infoStatus.label}
                                        </span>
                                    </div>
                                    <div className="flex items-center justify-between gap-2 pt-1">
                                        <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                                            {formatRupiah(trx.total_akhir)}
                                        </div>
                                        <Link
                                            href={route('struk.show', trx.id)}
                                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                            <Printer className="h-3.5 w-3.5" />
                                            Struk
                                        </Link>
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
                                <th className="px-5 py-3">Kode</th>
                                <th className="px-5 py-3">Waktu</th>
                                <th className="px-5 py-3">Kasir</th>
                                <th className="px-5 py-3">Metode</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Total</th>
                                <th className="px-5 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {penjualanTerbaru.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-5 py-10 text-center text-slate-500 dark:text-slate-400"
                                    >
                                        Belum ada transaksi tercatat.
                                    </td>
                                </tr>
                            ) : (
                                penjualanTerbaru.map((trx) => {
                                    const infoStatus = infoStatusPenjualan(trx.status);
                                    return (
                                        <tr
                                            key={trx.id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-5 py-3 text-xs font-medium text-slate-900 dark:text-slate-100">
                                                {trx.kode_transaksi}
                                            </td>
                                            <td className="px-5 py-3 text-slate-600 dark:text-slate-400">
                                                {formatWaktu(trx.waktu_transaksi)}
                                            </td>
                                            <td className="px-5 py-3 text-slate-700 dark:text-slate-300">
                                                {trx.kasir?.name || '-'}
                                            </td>
                                            <td className="px-5 py-3 text-slate-700 dark:text-slate-300">
                                                {labelMetodePembayaran(trx.pembayaran?.metode)}
                                            </td>
                                            <td className="px-5 py-3">
                                                <span
                                                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${infoStatus.kelas}`}
                                                >
                                                    {infoStatus.label}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                                                {formatRupiah(trx.total_akhir)}
                                            </td>
                                            <td className="px-5 py-3 text-right">
                                                <Link
                                                    href={route('struk.show', trx.id)}
                                                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                >
                                                    <Printer className="h-3.5 w-3.5" />
                                                    Struk
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </section>
        </AuthenticatedLayout>
    );
}
