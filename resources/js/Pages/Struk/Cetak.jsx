import {
    formatRupiah,
    formatWaktu,
    labelMetodePembayaran,
} from '@/lib/format';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import { useState } from 'react';

export default function CetakStruk({ penjualan, pengaturan, lebarKertas = '58mm' }) {
    const [ukuran, setUkuran] = useState(lebarKertas === '80mm' ? '80mm' : '58mm');

    const cetak = () => {
        window.print();
    };

    const pembayaran = penjualan.pembayaran;

    return (
        <div className="min-h-screen overflow-x-clip bg-slate-100 px-3 py-4 dark:bg-slate-950 sm:px-4 sm:py-6 print:bg-white print:p-0">
            <Head title={`Struk ${penjualan.kode_transaksi}`} />

            <style>{`
                @page {
                    size: ${ukuran} auto;
                    margin: 0;
                }
            `}</style>

            {/* Toolbar Kontrol Cetak */}
            <div className="no-print mx-auto mb-4 flex max-w-lg flex-wrap items-center justify-between gap-2.5 rounded-xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:mb-6 sm:p-4">
                <Link
                    href={route('kasir.index')}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:min-h-[42px] sm:text-sm"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali
                </Link>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
                        <button
                            type="button"
                            onClick={() => setUkuran('58mm')}
                            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold sm:px-3 ${
                                ukuran === '58mm'
                                    ? 'bg-emerald-700 text-white'
                                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                        >
                            58 mm
                        </button>
                        <button
                            type="button"
                            onClick={() => setUkuran('80mm')}
                            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold sm:px-3 ${
                                ukuran === '80mm'
                                    ? 'bg-emerald-700 text-white'
                                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800'
                            }`}
                        >
                            80 mm
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={cetak}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 sm:min-h-[42px] sm:px-4 sm:text-sm"
                    >
                        <Printer className="h-4 w-4" />
                        Cetak Struk
                    </button>
                </div>
            </div>

            {/* Area Kertas Struk Thermal */}
            <div className="flex justify-center overflow-x-auto pb-4 print:block print:overflow-visible print:pb-0">
                <div
                    className={`shrink-0 bg-white p-3 font-mono text-slate-900 shadow-sm print:shadow-none ${
                        ukuran === '58mm' ? 'w-[58mm] text-[11px]' : 'w-[80mm] text-[12px]'
                    }`}
                >
                <div className="border-b border-dashed border-slate-400 pb-2 text-center">
                    {pengaturan.tampilkan_logo_struk && (
                        <img
                            src="/images/logo.webp"
                            alt={pengaturan.nama_koperasi}
                            className="mx-auto mb-1.5 h-10 w-10 object-contain grayscale print:grayscale"
                        />
                    )}
                    <div className="text-sm font-bold leading-tight">
                        {pengaturan.nama_koperasi}
                    </div>
                    {pengaturan.subjudul && (
                        <div className="mt-0.5 text-[10px]">{pengaturan.subjudul}</div>
                    )}
                    {pengaturan.alamat && (
                        <div className="mt-0.5 text-[10px]">{pengaturan.alamat}</div>
                    )}
                    {pengaturan.telepon && (
                        <div className="text-[10px]">Telp: {pengaturan.telepon}</div>
                    )}
                    {pengaturan.header_struk && (
                        <div className="mt-1 text-[10px]">{pengaturan.header_struk}</div>
                    )}
                </div>

                <div className="space-y-0.5 border-b border-dashed border-slate-400 py-2 text-[10px]">
                    <div className="flex justify-between">
                        <span>No</span>
                        <span className="font-semibold">{penjualan.kode_transaksi}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Waktu</span>
                        <span>{formatWaktu(penjualan.waktu_transaksi)}</span>
                    </div>
                    {pengaturan.tampilkan_kasir_struk && (
                        <div className="flex justify-between">
                            <span>Kasir</span>
                            <span>{penjualan.kasir?.name || '-'}</span>
                        </div>
                    )}
                    {penjualan.nama_pelanggan && (
                        <div className="flex justify-between">
                            <span>Pembeli</span>
                            <span>{penjualan.nama_pelanggan}</span>
                        </div>
                    )}
                </div>

                {/* Daftar Item */}
                <div className="space-y-1.5 border-b border-dashed border-slate-400 py-2">
                    {penjualan.detail_penjualan?.map((item) => (
                        <div key={item.id}>
                            <div className="font-medium leading-tight">{item.nama_produk}</div>
                            <div className="flex justify-between text-[10px]">
                                <span>
                                    {item.jumlah} {item.satuan_produk} x{' '}
                                    {formatRupiah(item.harga_jual_satuan)}
                                </span>
                                <span className="font-semibold">
                                    {formatRupiah(item.subtotal)}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Total & Pembayaran */}
                <div className="space-y-1 border-b border-dashed border-slate-400 py-2">
                    <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatRupiah(penjualan.subtotal)}</span>
                    </div>
                    {penjualan.diskon > 0 && (
                        <div className="flex justify-between">
                            <span>Diskon</span>
                            <span>-{formatRupiah(penjualan.diskon)}</span>
                        </div>
                    )}
                    <div className="flex justify-between text-xs font-bold">
                        <span>TOTAL</span>
                        <span>{formatRupiah(penjualan.total_akhir)}</span>
                    </div>
                    {pembayaran && (
                        <>
                            <div className="flex justify-between pt-1">
                                <span>{labelMetodePembayaran(pembayaran.metode)}</span>
                                <span>{formatRupiah(pembayaran.nominal_dibayar)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Kembalian</span>
                                <span>{formatRupiah(pembayaran.kembalian)}</span>
                            </div>
                            <div className="flex justify-between text-[10px]">
                                <span>Status</span>
                                <span className="font-bold">
                                    {pembayaran.status === 'lunas'
                                        ? 'LUNAS'
                                        : 'MENUNGGU KONFIRMASI'}
                                </span>
                            </div>
                        </>
                    )}
                </div>

                {pengaturan.footer_struk && (
                    <div className="pt-2 text-center text-[10px] leading-snug">
                        {pengaturan.footer_struk}
                    </div>
                )}
                </div>
            </div>
        </div>
    );
}
