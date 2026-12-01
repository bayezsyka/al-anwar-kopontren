import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, useForm } from '@inertiajs/react';
import { Edit3, Plus, Search, Trash2, X } from 'lucide-react';
import { useState } from 'react';

export default function KategoriKeuanganPage({ daftarKategori = [], filter = {} }) {
    const [cari, setCari] = useState(filter.cari || '');
    const [jenis, setJenis] = useState(filter.jenis || '');
    const [modalTerbuka, setModalTerbuka] = useState(false);
    const [itemEdit, setItemEdit] = useState(null);

    const { data, setData, post, put, processing, errors, clearErrors } = useForm({
        nama: '',
        jenis: 'pengeluaran',
        keterangan: '',
        aktif: true,
    });

    const terapkanFilter = (e) => {
        e.preventDefault();
        router.get(
            route('master.kategori-keuangan.index'),
            { cari, jenis },
            { preserveState: true, replace: true },
        );
    };

    const bukaTambah = () => {
        setItemEdit(null);
        setData({ nama: '', jenis: 'pengeluaran', keterangan: '', aktif: true });
        clearErrors();
        setModalTerbuka(true);
    };

    const bukaEdit = (item) => {
        setItemEdit(item);
        setData({
            nama: item.nama,
            jenis: item.jenis,
            keterangan: item.keterangan || '',
            aktif: Boolean(item.aktif),
        });
        clearErrors();
        setModalTerbuka(true);
    };

    const simpan = (e) => {
        e.preventDefault();
        if (itemEdit) {
            put(route('master.kategori-keuangan.update', itemEdit.id), {
                preserveScroll: true,
                onSuccess: () => setModalTerbuka(false),
            });
        } else {
            post(route('master.kategori-keuangan.store'), {
                preserveScroll: true,
                onSuccess: () => setModalTerbuka(false),
            });
        }
    };

    const hapus = (item) => {
        if (!window.confirm(`Hapus kategori keuangan "${item.nama}"?`)) return;
        router.delete(route('master.kategori-keuangan.destroy', item.id), {
            preserveScroll: true,
        });
    };

    return (
        <AuthenticatedLayout
            judul="Master Kategori Keuangan"
            aksiKanan={
                <button
                    type="button"
                    onClick={bukaTambah}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Kategori
                </button>
            }
        >
            <Head title="Master Kategori Keuangan" />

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
                        placeholder="Cari nama kategori keuangan..."
                        className="min-h-[42px] w-full rounded-lg pl-9 text-sm"
                    />
                </div>
                <select
                    value={jenis}
                    onChange={(e) => setJenis(e.target.value)}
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
                    {daftarKategori.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            Belum ada data kategori keuangan.
                        </div>
                    ) : (
                        daftarKategori.map((item) => (
                            <div key={item.id} className="space-y-2 p-4">
                                <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                            {item.nama}
                                        </div>
                                        {item.keterangan && (
                                            <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                {item.keterangan}
                                            </div>
                                        )}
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
                                    <span
                                        className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                                            item.aktif
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                        }`}
                                    >
                                        {item.aktif ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => bukaEdit(item)}
                                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => hapus(item)}
                                            className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                            aria-label="Hapus kategori keuangan"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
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
                                <th className="px-4 py-3">Nama Kategori</th>
                                <th className="px-4 py-3">Jenis</th>
                                <th className="px-4 py-3">Keterangan</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {daftarKategori.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                                    >
                                        Belum ada data kategori keuangan.
                                    </td>
                                </tr>
                            ) : (
                                daftarKategori.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                    >
                                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                                            {item.nama}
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
                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                            {item.keterangan || '-'}
                                        </td>
                                        <td className="px-4 py-3">
                                            <span
                                                className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                                                    item.aktif
                                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                }`}
                                            >
                                                {item.aktif ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => bukaEdit(item)}
                                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                >
                                                    <Edit3 className="h-3.5 w-3.5" />
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => hapus(item)}
                                                    className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                                    aria-label="Hapus kategori keuangan"
                                                >
                                                    <Trash2 className="h-3.5 w-3.5" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalTerbuka && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={simpan}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                {itemEdit
                                    ? 'Edit Kategori Keuangan'
                                    : 'Tambah Kategori Keuangan'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalTerbuka(false)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Nama Kategori
                                </label>
                                <input
                                    type="text"
                                    value={data.nama}
                                    onChange={(e) => setData('nama', e.target.value)}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {errors.nama && (
                                    <p className="mt-1 text-xs text-rose-600">{errors.nama}</p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Jenis
                                </label>
                                <select
                                    value={data.jenis}
                                    onChange={(e) => setData('jenis', e.target.value)}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    <option value="pemasukan">Pemasukan</option>
                                    <option value="pengeluaran">Pengeluaran</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Keterangan
                                </label>
                                <input
                                    type="text"
                                    value={data.keterangan}
                                    onChange={(e) => setData('keterangan', e.target.value)}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>

                            <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-slate-700 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    checked={data.aktif}
                                    onChange={(e) => setData('aktif', e.target.checked)}
                                    className="rounded"
                                />
                                <span>Kategori aktif</span>
                            </label>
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
