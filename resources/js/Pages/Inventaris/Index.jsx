import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah, formatTanggal, formatWaktu } from '@/lib/format';
import { Head, router, useForm } from '@inertiajs/react';
import { ArrowLeftRight, PackagePlus, Search, ShieldAlert, X } from 'lucide-react';
import { useState } from 'react';

const labelJenis = {
    masuk: {
        label: 'Stok Masuk',
        kelas: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    keluar: {
        label: 'Stok Keluar',
        kelas: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
    },
    penyesuaian: {
        label: 'Penyesuaian',
        kelas: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300',
    },
    penjualan: {
        label: 'Penjualan',
        kelas: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    },
    pembatalan: {
        label: 'Pembatalan',
        kelas: 'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800/70 dark:bg-sky-950/60 dark:text-sky-300',
    },
    transfer_ke_display: {
        label: 'Pindah ke Display',
        kelas: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
    },
    transfer_ke_gudang: {
        label: 'Pindah ke Gudang',
        kelas: 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
    },
    rusak: {
        label: 'Barang Rusak',
        kelas: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
    },
    kedaluwarsa: {
        label: 'Kedaluwarsa',
        kelas: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
    },
};

function badgeKedaluwarsa(tanggalKedaluwarsa, status) {
    if (status === 'rusak') {
        return {
            label: 'Rusak',
            kelas: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
        };
    }
    if (status === 'kedaluwarsa') {
        return {
            label: 'Kedaluwarsa',
            kelas: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
        };
    }
    if (!tanggalKedaluwarsa) {
        return null;
    }

    const hariTersisa = Math.ceil(
        (new Date(tanggalKedaluwarsa) - new Date().setHours(0, 0, 0, 0)) /
            (1000 * 60 * 60 * 24),
    );

    if (hariTersisa < 0) {
        return {
            label: 'Sudah Kedaluwarsa',
            kelas: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
        };
    }
    if (hariTersisa <= 7) {
        return {
            label: `H-${hariTersisa}`,
            kelas: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300',
        };
    }
    if (hariTersisa <= 30) {
        return {
            label: `H-${hariTersisa}`,
            kelas: 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300',
        };
    }

    return {
        label: 'Aman',
        kelas: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300',
    };
}

export default function InventarisIndex({
    daftarMutasi,
    daftarBatch,
    daftarProduk = [],
    stokMenipis = [],
    statistikBatch = {},
    filter = {},
}) {
    const [tabAktif, setTabAktif] = useState('batch');
    const [cariBatch, setCariBatch] = useState(filter.cari_batch || '');
    const [lokasiFilter, setLokasiFilter] = useState(filter.lokasi || '');
    const [statusBatchFilter, setStatusBatchFilter] = useState(filter.status_batch || '');
    const [produkFilter, setProdukFilter] = useState(filter.produk_id || '');
    const [jenisFilter, setJenisFilter] = useState(filter.jenis || '');

    const [modalRestokTerbuka, setModalRestokTerbuka] = useState(false);
    const [modalMutasiTerbuka, setModalMutasiTerbuka] = useState(false);
    const [batchTransfer, setBatchTransfer] = useState(null);
    const [batchStatus, setBatchStatus] = useState(null);

    const formRestok = useForm({
        produk_id: daftarProduk[0]?.id || '',
        jumlah: 10,
        lokasi: 'gudang',
        harga_beli: daftarProduk[0]?.harga_beli || 0,
        tanggal_kedaluwarsa: '',
        nomor_batch: '',
        keterangan: '',
    });

    const formMutasi = useForm({
        produk_id: daftarProduk[0]?.id || '',
        jenis: 'penyesuaian',
        nilai: 0,
        keterangan: '',
    });

    const formTransfer = useForm({
        batch_id: '',
        jumlah: 1,
        lokasi_tujuan: 'display',
        keterangan: '',
    });

    const formStatusBatch = useForm({
        batch_id: '',
        status: 'rusak',
        keterangan: '',
    });

    const produkTerpilihMutasi = daftarProduk.find(
        (p) => Number(p.id) === Number(formMutasi.data.produk_id),
    );

    const terapkanFilterBatch = (e) => {
        e.preventDefault();
        router.get(
            route('inventaris.index'),
            {
                cari_batch: cariBatch,
                lokasi: lokasiFilter,
                status_batch: statusBatchFilter,
                produk_id: produkFilter,
                jenis: jenisFilter,
            },
            { preserveState: true, replace: true },
        );
    };

    const terapkanFilterMutasi = (e) => {
        e.preventDefault();
        router.get(
            route('inventaris.index'),
            {
                cari_batch: cariBatch,
                lokasi: lokasiFilter,
                status_batch: statusBatchFilter,
                produk_id: produkFilter,
                jenis: jenisFilter,
            },
            { preserveState: true, replace: true },
        );
    };

    const bukaModalTransfer = (batch) => {
        setBatchTransfer(batch);
        formTransfer.setData({
            batch_id: batch.id,
            jumlah: batch.jumlah_sisa,
            lokasi_tujuan: batch.lokasi === 'gudang' ? 'display' : 'gudang',
            keterangan: '',
        });
        formTransfer.clearErrors();
    };

    const bukaModalStatus = (batch) => {
        setBatchStatus(batch);
        formStatusBatch.setData({
            batch_id: batch.id,
            status: 'rusak',
            keterangan: '',
        });
        formStatusBatch.clearErrors();
    };

    return (
        <AuthenticatedLayout
            judul="Inventaris & Stok Batch"
            aksiKanan={
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        type="button"
                        onClick={() => setModalMutasiTerbuka(true)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                        <ArrowLeftRight className="h-4 w-4" />
                        Penyesuaian
                    </button>
                    <button
                        type="button"
                        onClick={() => setModalRestokTerbuka(true)}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                    >
                        <PackagePlus className="h-4 w-4" />
                        Restok Batch
                    </button>
                </div>
            }
        >
            <Head title="Inventaris" />

            {/* Ringkasan Kedaluwarsa & Risiko FEFO */}
            <div className="mb-4 grid gap-3 sm:mb-5 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Batch Kedaluwarsa
                    </div>
                    <div className="mt-1.5 text-xl font-semibold tabular-nums text-rose-600 dark:text-rose-400 sm:text-2xl">
                        {statistikBatch.kedaluwarsa || 0}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Kedaluwarsa ≤ 7 Hari
                    </div>
                    <div className="mt-1.5 text-xl font-semibold tabular-nums text-amber-700 dark:text-amber-400 sm:text-2xl">
                        {statistikBatch.segera_7 || 0}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Kedaluwarsa ≤ 30 Hari
                    </div>
                    <div className="mt-1.5 text-xl font-semibold tabular-nums text-slate-900 dark:text-white sm:text-2xl">
                        {statistikBatch.segera_30 || 0}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                    <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        Nilai Stok Berisiko (30 Hari)
                    </div>
                    <div className="mt-1.5 text-lg font-semibold tabular-nums text-slate-900 dark:text-white sm:text-xl">
                        {formatRupiah(statistikBatch.nilai_berisiko || 0)}
                    </div>
                </div>
            </div>

            {stokMenipis.length > 0 && (
                <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-800/70 dark:bg-amber-950/40">
                    <div className="mb-2 text-sm font-semibold text-amber-900 dark:text-amber-200">
                        {stokMenipis.length} Produk Perlu Restok
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {stokMenipis.map((p) => (
                            <button
                                key={p.id}
                                type="button"
                                onClick={() => {
                                    formRestok.setData({
                                        produk_id: p.id,
                                        jumlah: 10,
                                        lokasi: 'display',
                                        harga_beli: p.harga_beli || 0,
                                        tanggal_kedaluwarsa: '',
                                        nomor_batch: '',
                                        keterangan: 'Restok produk menipis',
                                    });
                                    setModalRestokTerbuka(true);
                                }}
                                className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
                            >
                                {p.nama} (D:{p.stok_display} · G:{p.stok_gudang} {p.satuan?.singkatan})
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Tab Navigasi */}
            <div className="mb-4 flex flex-wrap gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                <button
                    type="button"
                    onClick={() => setTabAktif('batch')}
                    className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition ${
                        tabAktif === 'batch'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                >
                    Stok Batch (FEFO)
                </button>
                <button
                    type="button"
                    onClick={() => setTabAktif('mutasi')}
                    className={`min-h-[40px] rounded-lg px-4 py-2 text-sm font-semibold transition ${
                        tabAktif === 'mutasi'
                            ? 'bg-emerald-700 text-white'
                            : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                >
                    Riwayat Mutasi
                </button>
            </div>

            {tabAktif === 'batch' ? (
                <>
                    <form
                        onSubmit={terapkanFilterBatch}
                        className="mb-4 flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:p-4"
                    >
                        <div className="relative w-full sm:min-w-[220px] sm:flex-1">
                            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={cariBatch}
                                onChange={(e) => setCariBatch(e.target.value)}
                                placeholder="Cari nomor batch, produk, SKU, atau barcode..."
                                className="min-h-[42px] w-full rounded-lg pl-9 text-sm"
                            />
                        </div>
                        <select
                            value={lokasiFilter}
                            onChange={(e) => setLokasiFilter(e.target.value)}
                            className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                        >
                            <option value="">Semua Lokasi</option>
                            <option value="display">Display / Rak Toko</option>
                            <option value="gudang">Gudang</option>
                        </select>
                        <select
                            value={statusBatchFilter}
                            onChange={(e) => setStatusBatchFilter(e.target.value)}
                            className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                        >
                            <option value="">Status Aktif & Bermasalah</option>
                            <option value="aktif">Aktif</option>
                            <option value="habis">Habis</option>
                            <option value="rusak">Rusak</option>
                            <option value="kedaluwarsa">Kedaluwarsa</option>
                        </select>
                        <button
                            type="submit"
                            className="min-h-[42px] w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-emerald-700 dark:hover:bg-emerald-800 sm:w-auto"
                        >
                            Filter
                        </button>
                    </form>

                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                        {/* Tampilan Mobile Batch */}
                        <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                            {daftarBatch.data.length === 0 ? (
                                <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                    Belum ada data batch inventaris.
                                </div>
                            ) : (
                                daftarBatch.data.map((b) => {
                                    const badgeExp = badgeKedaluwarsa(
                                        b.tanggal_kedaluwarsa,
                                        b.status,
                                    );
                                    return (
                                        <div key={b.id} className="space-y-2.5 p-4">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                                        {b.nomor_batch} · {formatTanggal(b.tanggal_masuk)}
                                                    </div>
                                                    <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                        {b.produk?.nama}
                                                    </div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                                        {b.produk?.kode_sku}
                                                    </div>
                                                </div>
                                                <span
                                                    className={`inline-flex shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${
                                                        b.lokasi === 'display'
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                    }`}
                                                >
                                                    {b.lokasi === 'display' ? 'Display' : 'Gudang'}
                                                </span>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                                <div className="flex flex-wrap items-center gap-1.5 text-slate-600 dark:text-slate-400">
                                                    <span>
                                                        Exp:{' '}
                                                        {b.tanggal_kedaluwarsa
                                                            ? formatTanggal(b.tanggal_kedaluwarsa)
                                                            : 'Tidak ada'}
                                                    </span>
                                                    {badgeExp && (
                                                        <span
                                                            className={`inline-flex rounded border px-1.5 py-0.5 text-[11px] font-semibold ${badgeExp.kelas}`}
                                                        >
                                                            {badgeExp.label}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-sm tabular-nums">
                                                    <span className="font-semibold text-slate-900 dark:text-white">
                                                        {b.jumlah_sisa}
                                                    </span>
                                                    <span className="text-slate-400 dark:text-slate-500">
                                                        /{b.jumlah_awal} {b.produk?.satuan?.singkatan}
                                                    </span>
                                                </div>
                                            </div>

                                            {b.status === 'aktif' && b.jumlah_sisa > 0 && (
                                                <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => bukaModalTransfer(b)}
                                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                    >
                                                        <ArrowLeftRight className="h-3.5 w-3.5" />
                                                        {b.lokasi === 'gudang'
                                                            ? 'Ke Display'
                                                            : 'Ke Gudang'}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => bukaModalStatus(b)}
                                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                                    >
                                                        <ShieldAlert className="h-3.5 w-3.5" />
                                                        Status
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Tampilan Desktop Batch */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                                    <tr>
                                        <th className="px-4 py-3">Batch / Masuk</th>
                                        <th className="px-4 py-3">Produk</th>
                                        <th className="px-4 py-3">Lokasi</th>
                                        <th className="px-4 py-3">Kedaluwarsa</th>
                                        <th className="px-4 py-3 text-right">Sisa / Awal</th>
                                        <th className="px-4 py-3 text-right">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {daftarBatch.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={6}
                                                className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                                            >
                                                Belum ada data batch inventaris.
                                            </td>
                                        </tr>
                                    ) : (
                                        daftarBatch.data.map((b) => {
                                            const badgeExp = badgeKedaluwarsa(
                                                b.tanggal_kedaluwarsa,
                                                b.status,
                                            );
                                            return (
                                                <tr
                                                    key={b.id}
                                                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                                >
                                                    <td className="px-4 py-3">
                                                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                            {b.nomor_batch}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            {formatTanggal(b.tanggal_masuk)}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-medium text-slate-900 dark:text-slate-100">
                                                            {b.produk?.nama}
                                                        </div>
                                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                                            {b.produk?.kode_sku}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span
                                                            className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                                                                b.lokasi === 'display'
                                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                                    : 'border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                            }`}
                                                        >
                                                            {b.lokasi === 'display'
                                                                ? 'Display'
                                                                : 'Gudang'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="text-xs text-slate-700 dark:text-slate-300">
                                                            {b.tanggal_kedaluwarsa
                                                                ? formatTanggal(
                                                                      b.tanggal_kedaluwarsa,
                                                                  )
                                                                : 'Tidak ada'}
                                                        </div>
                                                        {badgeExp && (
                                                            <span
                                                                className={`mt-1 inline-flex rounded border px-1.5 py-0.5 text-[11px] font-semibold ${badgeExp.kelas}`}
                                                            >
                                                                {badgeExp.label}
                                                            </span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-right tabular-nums">
                                                        <span className="font-semibold text-slate-900 dark:text-white">
                                                            {b.jumlah_sisa}
                                                        </span>
                                                        <span className="text-slate-400 dark:text-slate-500">
                                                            /{b.jumlah_awal}{' '}
                                                            {b.produk?.satuan?.singkatan}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right">
                                                        {b.status === 'aktif' && b.jumlah_sisa > 0 && (
                                                            <div className="flex justify-end gap-1.5">
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        bukaModalTransfer(b)
                                                                    }
                                                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                                >
                                                                    <ArrowLeftRight className="h-3.5 w-3.5" />
                                                                    {b.lokasi === 'gudang'
                                                                        ? 'Ke Display'
                                                                        : 'Ke Gudang'}
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        bukaModalStatus(b)
                                                                    }
                                                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                                                >
                                                                    <ShieldAlert className="h-3.5 w-3.5" />
                                                                    Status
                                                                </button>
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <Pagination links={daftarBatch.links} />
                </>
            ) : (
                <>
                    <form
                        onSubmit={terapkanFilterMutasi}
                        className="mb-4 flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:p-4"
                    >
                        <select
                            value={produkFilter}
                            onChange={(e) => setProdukFilter(e.target.value)}
                            className="min-h-[42px] w-full rounded-lg text-sm sm:min-w-[220px] sm:flex-1"
                        >
                            <option value="">Semua Produk</option>
                            {daftarProduk.map((p) => (
                                <option key={p.id} value={p.id}>
                                    {p.nama} (Total: {p.stok} {p.satuan?.singkatan})
                                </option>
                            ))}
                        </select>

                        <select
                            value={jenisFilter}
                            onChange={(e) => setJenisFilter(e.target.value)}
                            className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                        >
                            <option value="">Semua Jenis Mutasi</option>
                            <option value="masuk">Stok Masuk</option>
                            <option value="keluar">Stok Keluar</option>
                            <option value="penyesuaian">Penyesuaian</option>
                            <option value="penjualan">Penjualan</option>
                            <option value="pembatalan">Pembatalan</option>
                            <option value="transfer_ke_display">Pindah ke Display</option>
                            <option value="transfer_ke_gudang">Pindah ke Gudang</option>
                            <option value="rusak">Barang Rusak</option>
                            <option value="kedaluwarsa">Barang Kedaluwarsa</option>
                        </select>

                        <button
                            type="submit"
                            className="min-h-[42px] w-full rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-emerald-700 dark:hover:bg-emerald-800 sm:w-auto"
                        >
                            Filter
                        </button>
                    </form>

                    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                        {/* Tampilan Mobile Mutasi */}
                        <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                            {daftarMutasi.data.length === 0 ? (
                                <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                                    Belum ada riwayat mutasi stok.
                                </div>
                            ) : (
                                daftarMutasi.data.map((m) => {
                                    const info = labelJenis[m.jenis] || {
                                        label: m.jenis,
                                        kelas: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
                                    };
                                    return (
                                        <div key={m.id} className="space-y-2 p-4">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                        {m.produk?.nama || '-'}
                                                    </div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                                        {formatWaktu(m.created_at)} ·{' '}
                                                        {m.pengguna?.name || 'Sistem'}
                                                    </div>
                                                    {m.batch && (
                                                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                            {m.batch.nomor_batch} ({m.batch.lokasi})
                                                        </div>
                                                    )}
                                                </div>
                                                <span
                                                    className={`inline-flex shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${info.kelas}`}
                                                >
                                                    {info.label}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between gap-2 text-xs">
                                                <span className="text-slate-600 dark:text-slate-400">
                                                    {m.keterangan || '-'}
                                                </span>
                                                <div className="shrink-0 tabular-nums">
                                                    <span
                                                        className={`font-semibold ${
                                                            m.jumlah >= 0
                                                                ? 'text-emerald-700 dark:text-emerald-400'
                                                                : 'text-rose-600 dark:text-rose-400'
                                                        }`}
                                                    >
                                                        {m.jumlah > 0 ? `+${m.jumlah}` : m.jumlah}
                                                    </span>
                                                    <span className="ml-2 text-slate-500 dark:text-slate-400">
                                                        ({m.stok_sebelum} → {m.stok_sesudah})
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            )}
                        </div>

                        {/* Tampilan Desktop Mutasi */}
                        <div className="hidden overflow-x-auto md:block">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                                    <tr>
                                        <th className="px-4 py-3">Waktu</th>
                                        <th className="px-4 py-3">Produk / Batch</th>
                                        <th className="px-4 py-3">Jenis</th>
                                        <th className="px-4 py-3 text-right">Perubahan</th>
                                        <th className="px-4 py-3 text-right">Sebelum</th>
                                        <th className="px-4 py-3 text-right">Sesudah</th>
                                        <th className="px-4 py-3">Petugas</th>
                                        <th className="px-4 py-3">Keterangan</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {daftarMutasi.data.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={8}
                                                className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                                            >
                                                Belum ada riwayat mutasi stok.
                                            </td>
                                        </tr>
                                    ) : (
                                        daftarMutasi.data.map((m) => {
                                            const info = labelJenis[m.jenis] || {
                                                label: m.jenis,
                                                kelas: 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
                                            };
                                            return (
                                                <tr
                                                    key={m.id}
                                                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                                >
                                                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                                        {formatWaktu(m.created_at)}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-medium text-slate-900 dark:text-slate-100">
                                                            {m.produk?.nama || '-'}
                                                        </div>
                                                        {m.batch && (
                                                            <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                                                {m.batch.nomor_batch} ({m.batch.lokasi})
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span
                                                            className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${info.kelas}`}
                                                        >
                                                            {info.label}
                                                        </span>
                                                    </td>
                                                    <td
                                                        className={`px-4 py-3 text-right font-semibold tabular-nums ${
                                                            m.jumlah >= 0
                                                                ? 'text-emerald-700 dark:text-emerald-400'
                                                                : 'text-rose-600 dark:text-rose-400'
                                                        }`}
                                                    >
                                                        {m.jumlah > 0 ? `+${m.jumlah}` : m.jumlah}
                                                    </td>
                                                    <td className="px-4 py-3 text-right tabular-nums text-slate-600 dark:text-slate-400">
                                                        {m.stok_sebelum}
                                                    </td>
                                                    <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                                        {m.stok_sesudah}
                                                    </td>
                                                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                                                        {m.pengguna?.name || 'Sistem'}
                                                    </td>
                                                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                                        {m.keterangan || '-'}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <Pagination links={daftarMutasi.links} />
                </>
            )}

            {/* Modal Restok Batch */}
            {modalRestokTerbuka && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            formRestok.post(route('inventaris.restok'), {
                                preserveScroll: true,
                                onSuccess: () => {
                                    setModalRestokTerbuka(false);
                                    formRestok.reset();
                                },
                            });
                        }}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                Restok Batch Baru
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalRestokTerbuka(false)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Produk
                                </label>
                                <select
                                    value={formRestok.data.produk_id}
                                    onChange={(e) => {
                                        const terpilih = daftarProduk.find(
                                            (p) => Number(p.id) === Number(e.target.value),
                                        );
                                        formRestok.setData((prev) => ({
                                            ...prev,
                                            produk_id: e.target.value,
                                            harga_beli: terpilih?.harga_beli ?? prev.harga_beli,
                                        }));
                                    }}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    {daftarProduk.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.nama}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Lokasi Simpan
                                    </label>
                                    <select
                                        value={formRestok.data.lokasi}
                                        onChange={(e) =>
                                            formRestok.setData('lokasi', e.target.value)
                                        }
                                        className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                    >
                                        <option value="gudang">Gudang</option>
                                        <option value="display">Display / Rak Toko</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Jumlah Masuk
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        value={formRestok.data.jumlah}
                                        onChange={(e) =>
                                            formRestok.setData('jumlah', e.target.value)
                                        }
                                        className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Tanggal Kedaluwarsa
                                    </label>
                                    <input
                                        type="date"
                                        value={formRestok.data.tanggal_kedaluwarsa}
                                        onChange={(e) =>
                                            formRestok.setData(
                                                'tanggal_kedaluwarsa',
                                                e.target.value,
                                            )
                                        }
                                        className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Harga Beli Batch
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formRestok.data.harga_beli}
                                        onChange={(e) =>
                                            formRestok.setData('harga_beli', e.target.value)
                                        }
                                        className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Nomor Batch (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={formRestok.data.nomor_batch}
                                    onChange={(e) =>
                                        formRestok.setData('nomor_batch', e.target.value)
                                    }
                                    placeholder="Otomatis jika dikosongkan"
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Keterangan
                                </label>
                                <input
                                    type="text"
                                    value={formRestok.data.keterangan}
                                    onChange={(e) =>
                                        formRestok.setData('keterangan', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setModalRestokTerbuka(false)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={formRestok.processing}
                                className="min-h-[42px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Simpan Restok
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal Pindah Lokasi Stok */}
            {batchTransfer && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            formTransfer.post(route('inventaris.transfer'), {
                                preserveScroll: true,
                                onSuccess: () => setBatchTransfer(null),
                            });
                        }}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                Pindah Lokasi Batch
                            </h3>
                            <button
                                type="button"
                                onClick={() => setBatchTransfer(null)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
                            <div className="font-semibold text-slate-900 dark:text-white">
                                {batchTransfer.produk?.nama}
                            </div>
                            <div className="mt-1 text-slate-600 dark:text-slate-400">
                                {batchTransfer.nomor_batch} · Tersedia:{' '}
                                {batchTransfer.jumlah_sisa}
                            </div>
                        </div>

                        <div className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Lokasi Tujuan
                                </label>
                                <select
                                    value={formTransfer.data.lokasi_tujuan}
                                    onChange={(e) =>
                                        formTransfer.setData('lokasi_tujuan', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    <option value="display">Display / Rak Toko</option>
                                    <option value="gudang">Gudang</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Jumlah Dipindahkan
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    max={batchTransfer.jumlah_sisa}
                                    value={formTransfer.data.jumlah}
                                    onChange={(e) =>
                                        formTransfer.setData('jumlah', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {formTransfer.errors.jumlah && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formTransfer.errors.jumlah}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Keterangan
                                </label>
                                <input
                                    type="text"
                                    value={formTransfer.data.keterangan}
                                    onChange={(e) =>
                                        formTransfer.setData('keterangan', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setBatchTransfer(null)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={formTransfer.processing}
                                className="min-h-[42px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Pindahkan Stok
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal Tandai Status Batch Rusak / Kedaluwarsa */}
            {batchStatus && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            formStatusBatch.post(route('inventaris.status-batch'), {
                                preserveScroll: true,
                                onSuccess: () => setBatchStatus(null),
                            });
                        }}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                Penyesuaian Status Batch
                            </h3>
                            <button
                                type="button"
                                onClick={() => setBatchStatus(null)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-slate-800/50">
                            <div className="font-semibold text-slate-900 dark:text-white">
                                {batchStatus.produk?.nama}
                            </div>
                            <div className="mt-1 text-slate-600 dark:text-slate-400">
                                {batchStatus.nomor_batch} · Sisa {batchStatus.jumlah_sisa}
                            </div>
                        </div>

                        <div className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Status Baru
                                </label>
                                <select
                                    value={formStatusBatch.data.status}
                                    onChange={(e) =>
                                        formStatusBatch.setData('status', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    <option value="rusak">Rusak</option>
                                    <option value="kedaluwarsa">Kedaluwarsa</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Keterangan
                                </label>
                                <input
                                    type="text"
                                    value={formStatusBatch.data.keterangan}
                                    onChange={(e) =>
                                        formStatusBatch.setData('keterangan', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setBatchStatus(null)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={formStatusBatch.processing}
                                className="min-h-[42px] rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800"
                            >
                                Tandai & Nolkan Sisa
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal Mutasi / Penyesuaian Fisik */}
            {modalMutasiTerbuka && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            formMutasi.post(route('inventaris.store'), {
                                preserveScroll: true,
                                onSuccess: () => {
                                    setModalMutasiTerbuka(false);
                                    formMutasi.reset();
                                },
                            });
                        }}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                Penyesuaian / Mutasi Stok
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalMutasiTerbuka(false)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Produk
                                </label>
                                <select
                                    value={formMutasi.data.produk_id}
                                    onChange={(e) =>
                                        formMutasi.setData('produk_id', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    {daftarProduk.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.nama} (Total: {p.stok} {p.satuan?.singkatan})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Jenis Mutasi
                                </label>
                                <select
                                    value={formMutasi.data.jenis}
                                    onChange={(e) =>
                                        formMutasi.setData('jenis', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    <option value="penyesuaian">
                                        Penyesuaian (Hitung Ulang Stok Fisik)
                                    </option>
                                    <option value="masuk">Stok Masuk</option>
                                    <option value="keluar">Stok Keluar</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    {formMutasi.data.jenis === 'penyesuaian'
                                        ? `Stok Fisik Aktual (Saat ini: ${produkTerpilihMutasi?.stok ?? 0})`
                                        : 'Jumlah Barang'}
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formMutasi.data.nilai}
                                    onChange={(e) =>
                                        formMutasi.setData('nilai', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {(formMutasi.errors.jumlah || formMutasi.errors.nilai) && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formMutasi.errors.jumlah || formMutasi.errors.nilai}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Keterangan
                                </label>
                                <input
                                    type="text"
                                    value={formMutasi.data.keterangan}
                                    onChange={(e) =>
                                        formMutasi.setData('keterangan', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setModalMutasiTerbuka(false)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={formMutasi.processing}
                                className="min-h-[42px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Simpan Mutasi
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
