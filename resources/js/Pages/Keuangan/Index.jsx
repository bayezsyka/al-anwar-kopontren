import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah, formatTanggal } from '@/lib/format';
import { Head, router, useForm } from '@inertiajs/react';
import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';

export default function KeuanganIndex({
    daftarTransaksi,
    ringkasan,
    daftarKategoriKeuangan = [],
    filter = {},
}) {
    const [tanggalMulai, setTanggalMulai] = useState(filter.tanggal_mulai || '');
    const [tanggalSelesai, setTanggalSelesai] = useState(filter.tanggal_selesai || '');
    const [jenisFilter, setJenisFilter] = useState(filter.jenis || '');
    const [modalTerbuka, setModalTerbuka] = useState(false);

    const kategoriAwal =
        daftarKategoriKeuangan.find((k) => k.jenis === 'pengeluaran')?.nama ||
        'Operasional';

    const { data, setData, post, processing, errors, reset } = useForm({
        jenis: 'pengeluaran',
        kategori: kategoriAwal,
        nominal: 0,
        tanggal_transaksi: new Date().toISOString().slice(0, 10),
        keterangan: '',
    });

    const kategoriSesuaiJenis = daftarKategoriKeuangan.filter(
        (k) => k.jenis === data.jenis,
    );

    const terapkanFilter = (e) => {
        e.preventDefault();
        router.get(
            route('keuangan.index'),
            {
                tanggal_mulai: tanggalMulai,
                tanggal_selesai: tanggalSelesai,
                jenis: jenisFilter,
            },
            { preserveState: true, replace: true },
        );
    };

    const simpanCatatan = (e) => {
        e.preventDefault();
        post(route('keuangan.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setModalTerbuka(false);
                reset();
            },
        });
    };

    const hapusCatatan = (item) => {
        if (!window.confirm(`Hapus catatan keuangan ${item.kode_keuangan}?`)) return;
        router.delete(route('keuangan.destroy', item.id), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            judul="Keuangan Kopontren"
            aksiKanan={
                <button
                    type="button"
                    onClick={() => setModalTerbuka(true)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                    <Plus className="h-4 w-4" />
                    Catat Transaksi
                </button>
            }
        >
            <Head title="Keuangan" />

            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Total Pemasukan
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400 sm:text-2xl">
                        {formatRupiah(ringkasan.total_pemasukan)}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Total Pengeluaran
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-rose-600 dark:text-rose-400 sm:text-2xl">
                        {formatRupiah(ringkasan.total_pengeluaran)}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Arus Kas Bersih
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-slate-900 dark:text-white sm:text-2xl">
                        {formatRupiah(ringkasan.saldo_bersih)}
                    </div>
                </div>
                <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        Laba Kotor Penjualan
                    </div>
                    <div className="mt-2 text-xl font-semibold tabular-nums text-emerald-700 dark:text-emerald-400 sm:text-2xl">
                        {formatRupiah(ringkasan.laba_kotor)}
                    </div>
                </div>
            </div>

            <form
                onSubmit={terapkanFilter}
                className="mb-4 mt-4 flex flex-col gap-2.5 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900 sm:mt-5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3 sm:p-4"
            >
                <input
                    type="date"
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                />
                <span className="hidden text-sm text-slate-500 dark:text-slate-400 sm:inline">
                    s/d
                </span>
                <input
                    type="date"
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                />
                <select
                    value={jenisFilter}
                    onChange={(e) => setJenisFilter(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                >
                    <option value="">Semua Jenis</option>
                    <option value="pemasukan">Pemasukan</option>
                    <option value="pengeluaran">Pengeluaran</option>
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
                    {daftarTransaksi.data.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            Belum ada catatan transaksi keuangan pada periode ini.
                        </div>
                    ) : (
                        daftarTransaksi.data.map((item) => (
                            <div key={item.id} className="space-y-2 p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            {item.kode_keuangan}
                                        </div>
                                        <div className="mt-0.5 text-sm font-medium text-slate-800 dark:text-slate-200">
                                            {item.kategori}
                                        </div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">
                                            {formatTanggal(item.tanggal_transaksi)}
                                            {item.keterangan ? ` · ${item.keterangan}` : ''}
                                        </div>
                                    </div>
                                    <span
                                        className={`inline-flex shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${
                                            item.jenis === 'pemasukan'
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300'
                                        }`}
                                    >
                                        {item.jenis === 'pemasukan' ? 'Pemasukan' : 'Pengeluaran'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-2 pt-1">
                                    <div
                                        className={`text-sm font-semibold tabular-nums ${
                                            item.jenis === 'pemasukan'
                                                ? 'text-emerald-700 dark:text-emerald-400'
                                                : 'text-rose-600 dark:text-rose-400'
                                        }`}
                                    >
                                        {formatRupiah(item.nominal)}
                                    </div>
                                    {!item.penjualan_id ? (
                                        <button
                                            type="button"
                                            onClick={() => hapusCatatan(item)}
                                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                            aria-label="Hapus catatan"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus
                                        </button>
                                    ) : (
                                        <span className="text-xs text-slate-400 dark:text-slate-500">
                                            Otomatis
                                        </span>
                                    )}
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
                                <th className="px-4 py-3">Kode</th>
                                <th className="px-4 py-3">Tanggal</th>
                                <th className="px-4 py-3">Jenis</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3">Keterangan</th>
                                <th className="px-4 py-3 text-right">Nominal</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {daftarTransaksi.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                                    >
                                        Belum ada catatan transaksi keuangan pada periode ini.
                                    </td>
                                </tr>
                            ) : (
                                daftarTransaksi.data.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                    >
                                        <td className="px-4 py-3 text-xs font-semibold text-slate-900 dark:text-slate-100">
                                            {item.kode_keuangan}
                                        </td>
                                        <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                                            {formatTanggal(item.tanggal_transaksi)}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                                                    item.jenis === 'pemasukan'
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300'
                                                }`}
                                            >
                                                {item.jenis === 'pemasukan'
                                                    ? 'Pemasukan'
                                                    : 'Pengeluaran'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">
                                            {item.kategori}
                                        </td>
                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                            {item.keterangan || '-'}
                                        </td>
                                        <td
                                            className={`px-4 py-3 text-right font-semibold tabular-nums ${
                                                item.jenis === 'pemasukan'
                                                    ? 'text-emerald-700 dark:text-emerald-400'
                                                    : 'text-rose-600 dark:text-rose-400'
                                            }`}
                                        >
                                            {formatRupiah(item.nominal)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            {!item.penjualan_id ? (
                                                <button
                                                    type="button"
                                                    onClick={() => hapusCatatan(item)}
                                                    className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                                    aria-label="Hapus catatan"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            ) : (
                                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                                    Otomatis
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            <Pagination links={daftarTransaksi.links} />

            {/* Modal Catat Transaksi Manual */}
            {modalTerbuka && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={simpanCatatan}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                Catat Transaksi Keuangan
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalTerbuka(false)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Jenis Transaksi
                                </label>
                                <select
                                    value={data.jenis}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        const katPertama =
                                            daftarKategoriKeuangan.find(
                                                (k) => k.jenis === val,
                                            )?.nama ||
                                            (val === 'pemasukan'
                                                ? 'Pemasukan Lainnya'
                                                : 'Operasional');
                                        setData((prev) => ({
                                            ...prev,
                                            jenis: val,
                                            kategori: katPertama,
                                        }));
                                    }}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    <option value="pemasukan">Pemasukan</option>
                                    <option value="pengeluaran">Pengeluaran</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Kategori
                                </label>
                                <select
                                    value={data.kategori}
                                    onChange={(e) => setData('kategori', e.target.value)}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    {kategoriSesuaiJenis.map((k) => (
                                        <option key={k.id} value={k.nama}>
                                            {k.nama}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Nominal (Rp)
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={data.nominal}
                                    onChange={(e) => setData('nominal', e.target.value)}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {errors.nominal && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {errors.nominal}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Tanggal Transaksi
                                </label>
                                <input
                                    type="date"
                                    value={data.tanggal_transaksi}
                                    onChange={(e) =>
                                        setData('tanggal_transaksi', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Keterangan
                                </label>
                                <textarea
                                    rows={2}
                                    value={data.keterangan}
                                    onChange={(e) => setData('keterangan', e.target.value)}
                                    className="mt-1 w-full rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setModalTerbuka(false)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={processing}
                                className="min-h-[42px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Simpan
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
