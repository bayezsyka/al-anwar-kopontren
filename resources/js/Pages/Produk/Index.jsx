import ModalScannerBarcode from '@/Components/ModalScannerBarcode';
import Pagination from '@/Components/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatRupiah } from '@/lib/format';
import { Head, router, useForm } from '@inertiajs/react';
import { Camera, Edit3, ImagePlus, Package, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export default function ProdukIndex({
    daftarProduk,
    daftarKategori = [],
    daftarSatuan = [],
    filter = {},
}) {
    const [cari, setCari] = useState(filter.cari || '');
    const [kategoriId, setKategoriId] = useState(filter.kategori_id || '');
    const [filterStok, setFilterStok] = useState(filter.stok || '');
    const [modalProdukTerbuka, setModalProdukTerbuka] = useState(false);
    const [scannerTerbuka, setScannerTerbuka] = useState(false);
    const [produkEdit, setProdukEdit] = useState(null);

    const formProduk = useForm({
        kategori_produk_id: daftarKategori[0]?.id || '',
        satuan_produk_id: daftarSatuan[0]?.id || '',
        kode_sku: '',
        barcode: '',
        nama: '',
        foto: null,
        hapus_foto: false,
        harga_beli: 0,
        harga_jual: 0,
        stok: 0,
        stok_minimum: 5,
        aktif: true,
    });

    const pratinjauFoto = useMemo(() => {
        if (formProduk.data.foto instanceof File) {
            return URL.createObjectURL(formProduk.data.foto);
        }
        if (!formProduk.data.hapus_foto && produkEdit?.foto_url) {
            return produkEdit.foto_url;
        }
        return null;
    }, [formProduk.data.foto, formProduk.data.hapus_foto, produkEdit]);

    useEffect(() => {
        if (!pratinjauFoto || !pratinjauFoto.startsWith('blob:')) {
            return undefined;
        }
        return () => URL.revokeObjectURL(pratinjauFoto);
    }, [pratinjauFoto]);

    const terapkanFilter = (e) => {
        e.preventDefault();
        router.get(
            route('produk.index'),
            { cari, kategori_id: kategoriId, stok: filterStok },
            { preserveState: true, replace: true },
        );
    };

    const bukaTambahProduk = () => {
        setProdukEdit(null);
        formProduk.reset();
        formProduk.setData({
            kategori_produk_id: daftarKategori[0]?.id || '',
            satuan_produk_id: daftarSatuan[0]?.id || '',
            kode_sku: '',
            barcode: '',
            nama: '',
            foto: null,
            hapus_foto: false,
            harga_beli: 0,
            harga_jual: 0,
            stok: 0,
            stok_minimum: 5,
            aktif: true,
        });
        formProduk.clearErrors();
        setModalProdukTerbuka(true);
    };

    const bukaEditProduk = (produk) => {
        setProdukEdit(produk);
        formProduk.setData({
            kategori_produk_id: produk.kategori_produk_id,
            satuan_produk_id: produk.satuan_produk_id,
            kode_sku: produk.kode_sku,
            barcode: produk.barcode || '',
            nama: produk.nama,
            foto: null,
            hapus_foto: false,
            harga_beli: produk.harga_beli,
            harga_jual: produk.harga_jual,
            stok: produk.stok,
            stok_minimum: produk.stok_minimum,
            aktif: Boolean(produk.aktif),
        });
        formProduk.clearErrors();
        setModalProdukTerbuka(true);
    };

    const simpanProduk = (e) => {
        e.preventDefault();
        formProduk.transform((data) => ({
            ...data,
            ...(produkEdit ? { _method: 'put' } : {}),
        }));
        formProduk.post(
            produkEdit ? route('produk.update', produkEdit.id) : route('produk.store'),
            {
                forceFormData: true,
                preserveScroll: true,
                onSuccess: () => setModalProdukTerbuka(false),
            },
        );
    };

    const hapusProduk = (produk) => {
        if (!window.confirm(`Hapus produk "${produk.nama}" dari daftar aktif?`)) return;
        router.delete(route('produk.destroy', produk.id), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            judul="Daftar Produk"
            aksiKanan={
                <button
                    type="button"
                    onClick={bukaTambahProduk}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Produk
                </button>
            }
        >
            <Head title="Produk" />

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
                        placeholder="Cari nama produk, SKU, atau barcode..."
                        className="min-h-[42px] w-full rounded-lg pl-9 text-sm"
                    />
                </div>

                <select
                    value={kategoriId}
                    onChange={(e) => setKategoriId(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                >
                    <option value="">Semua Kategori</option>
                    {daftarKategori.map((k) => (
                        <option key={k.id} value={k.id}>
                            {k.nama}
                        </option>
                    ))}
                </select>

                <select
                    value={filterStok}
                    onChange={(e) => setFilterStok(e.target.value)}
                    className="min-h-[42px] w-full rounded-lg text-sm sm:w-auto"
                >
                    <option value="">Semua Stok</option>
                    <option value="menipis">Stok Menipis</option>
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
                    {daftarProduk.data.length === 0 ? (
                        <div className="px-4 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                            Belum ada data produk.
                        </div>
                    ) : (
                        daftarProduk.data.map((produk) => {
                            const menipis = produk.stok <= produk.stok_minimum;
                            return (
                                <div key={produk.id} className="space-y-2.5 p-4">
                                    <div className="flex items-start justify-between gap-2.5">
                                        <div className="flex min-w-0 items-start gap-3">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                                                {produk.foto_url ? (
                                                    <img
                                                        src={produk.foto_url}
                                                        alt={produk.nama}
                                                        className="h-full w-full object-cover"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <Package className="h-5 w-5 text-slate-400 dark:text-slate-500" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                                    {produk.kode_sku}
                                                    {produk.barcode ? ` · ${produk.barcode}` : ''}
                                                </div>
                                                <div className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                                                    {produk.nama}
                                                </div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                                    {produk.kategori?.nama || '-'}
                                                </div>
                                            </div>
                                        </div>
                                        <span
                                            className={`inline-flex shrink-0 rounded-md border px-2 py-0.5 text-xs font-medium ${
                                                produk.aktif
                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                    : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                            }`}
                                        >
                                            {produk.aktif ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                        <div>
                                            <span className="text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                                                {formatRupiah(produk.harga_jual)}
                                            </span>
                                            <span className="ml-2 text-slate-500 dark:text-slate-400">
                                                Modal {formatRupiah(produk.harga_beli)}
                                            </span>
                                        </div>
                                        <span
                                            className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${
                                                menipis
                                                    ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300'
                                                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                            }`}
                                        >
                                            Stok: {produk.stok} {produk.satuan?.singkatan}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-end gap-1.5 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => bukaEditProduk(produk)}
                                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                        >
                                            <Edit3 className="h-3.5 w-3.5" />
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => hapusProduk(produk)}
                                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-rose-200 px-3 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                            aria-label="Hapus produk"
                                        >
                                            <Trash2 className="h-3.5 w-3.5" />
                                            Hapus
                                        </button>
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
                                <th className="px-4 py-3">SKU / Barcode</th>
                                <th className="px-4 py-3">Nama Produk</th>
                                <th className="px-4 py-3">Kategori</th>
                                <th className="px-4 py-3 text-right">Harga Beli</th>
                                <th className="px-4 py-3 text-right">Harga Jual</th>
                                <th className="px-4 py-3 text-right">Stok</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {daftarProduk.data.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={8}
                                        className="px-4 py-10 text-center text-slate-500 dark:text-slate-400"
                                    >
                                        Belum ada data produk.
                                    </td>
                                </tr>
                            ) : (
                                daftarProduk.data.map((produk) => {
                                    const menipis = produk.stok <= produk.stok_minimum;
                                    return (
                                        <tr
                                            key={produk.id}
                                            className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                        >
                                            <td className="px-4 py-3 text-xs">
                                                <div className="font-semibold text-slate-900 dark:text-slate-100">
                                                    {produk.kode_sku}
                                                </div>
                                                <div className="text-slate-500 dark:text-slate-400">
                                                    {produk.barcode || '-'}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                                                        {produk.foto_url ? (
                                                            <img
                                                                src={produk.foto_url}
                                                                alt={produk.nama}
                                                                className="h-full w-full object-cover"
                                                                loading="lazy"
                                                            />
                                                        ) : (
                                                            <Package className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                                                        )}
                                                    </div>
                                                    <span>{produk.nama}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                                                {produk.kategori?.nama || '-'}
                                            </td>
                                            <td className="px-4 py-3 text-right tabular-nums text-slate-600 dark:text-slate-400">
                                                {formatRupiah(produk.harga_beli)}
                                            </td>
                                            <td className="px-4 py-3 text-right font-semibold tabular-nums text-slate-900 dark:text-white">
                                                {formatRupiah(produk.harga_jual)}
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <span
                                                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-semibold tabular-nums ${
                                                        menipis
                                                            ? 'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300'
                                                            : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
                                                    }`}
                                                >
                                                    {produk.stok} {produk.satuan?.singkatan}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3">
                                                <span
                                                    className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                                                        produk.aktif
                                                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                            : 'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                    }`}
                                                >
                                                    {produk.aktif ? 'Aktif' : 'Nonaktif'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 text-right">
                                                <div className="flex justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => bukaEditProduk(produk)}
                                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                    >
                                                        <Edit3 className="h-3.5 w-3.5" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => hapusProduk(produk)}
                                                        className="inline-flex min-h-[36px] items-center rounded-lg border border-rose-200 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                                        aria-label="Hapus produk"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </button>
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

            <Pagination links={daftarProduk.links} />

            {/* Modal Tambah / Edit Produk */}
            {modalProdukTerbuka && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={simpanProduk}
                        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                {produkEdit ? 'Edit Produk' : 'Tambah Produk'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalProdukTerbuka(false)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Foto Produk
                                </label>
                                <div className="mt-1.5 flex items-center gap-3">
                                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                                        {pratinjauFoto ? (
                                            <img
                                                src={pratinjauFoto}
                                                alt="Pratinjau foto produk"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <Package className="h-6 w-6 text-slate-400 dark:text-slate-500" />
                                        )}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
                                            <ImagePlus className="h-4 w-4" />
                                            <span>{pratinjauFoto ? 'Ganti Foto' : 'Pilih Foto'}</span>
                                            <input
                                                key={`${produkEdit?.id ?? 'baru'}-${formProduk.data.hapus_foto ? 1 : 0}`}
                                                type="file"
                                                accept="image/jpeg,image/png,image/webp"
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0] || null;
                                                    formProduk.setData((prev) => ({
                                                        ...prev,
                                                        foto: file,
                                                        hapus_foto: false,
                                                    }));
                                                }}
                                                className="sr-only"
                                            />
                                        </label>
                                        {pratinjauFoto && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    formProduk.setData((prev) => ({
                                                        ...prev,
                                                        foto: null,
                                                        hapus_foto: true,
                                                    }))
                                                }
                                                className="inline-flex min-h-[38px] items-center rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/60"
                                            >
                                                Hapus
                                            </button>
                                        )}
                                    </div>
                                </div>
                                {formProduk.errors.foto && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formProduk.errors.foto}
                                    </p>
                                )}
                            </div>

                            <div className="sm:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Nama Produk
                                </label>
                                <input
                                    type="text"
                                    value={formProduk.data.nama}
                                    onChange={(e) =>
                                        formProduk.setData('nama', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {formProduk.errors.nama && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formProduk.errors.nama}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Kategori
                                </label>
                                <select
                                    value={formProduk.data.kategori_produk_id}
                                    onChange={(e) =>
                                        formProduk.setData(
                                            'kategori_produk_id',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    {daftarKategori.map((k) => (
                                        <option key={k.id} value={k.id}>
                                            {k.nama}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Satuan
                                </label>
                                <select
                                    value={formProduk.data.satuan_produk_id}
                                    onChange={(e) =>
                                        formProduk.setData(
                                            'satuan_produk_id',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    {daftarSatuan.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.nama} ({s.singkatan})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Kode SKU (Opsional)
                                </label>
                                <input
                                    type="text"
                                    value={formProduk.data.kode_sku}
                                    onChange={(e) =>
                                        formProduk.setData('kode_sku', e.target.value)
                                    }
                                    placeholder="Otomatis jika dikosongkan"
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {formProduk.errors.kode_sku && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formProduk.errors.kode_sku}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Barcode (Opsional)
                                </label>
                                <div className="mt-1 flex gap-1.5">
                                    <input
                                        type="text"
                                        value={formProduk.data.barcode}
                                        onChange={(e) =>
                                            formProduk.setData('barcode', e.target.value)
                                        }
                                        placeholder="Kosongkan jika tanpa barcode"
                                        className="min-h-[42px] w-full rounded-lg text-sm"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setScannerTerbuka(true)}
                                        className="inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-lg border border-slate-200 px-3 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                        title="Scan barcode via kamera"
                                    >
                                        <Camera className="h-4 w-4" />
                                    </button>
                                </div>
                                {formProduk.errors.barcode && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formProduk.errors.barcode}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Harga Beli (Rp)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formProduk.data.harga_beli}
                                    onChange={(e) =>
                                        formProduk.setData('harga_beli', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Harga Jual (Rp)
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formProduk.data.harga_jual}
                                    onChange={(e) =>
                                        formProduk.setData('harga_jual', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>

                            {!produkEdit && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                        Stok Awal
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={formProduk.data.stok}
                                        onChange={(e) =>
                                            formProduk.setData('stok', e.target.value)
                                        }
                                        className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Stok Minimum
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={formProduk.data.stok_minimum}
                                    onChange={(e) =>
                                        formProduk.setData('stok_minimum', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>

                            <div className="flex items-center sm:col-span-2">
                                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                    <input
                                        type="checkbox"
                                        checked={formProduk.data.aktif}
                                        onChange={(e) =>
                                            formProduk.setData('aktif', e.target.checked)
                                        }
                                        className="rounded"
                                    />
                                    <span>Produk aktif dijual di kasir</span>
                                </label>
                            </div>
                        </div>

                        {Object.keys(formProduk.errors).length > 0 && (
                            <ul role="alert" className="mt-4 list-disc space-y-1 pl-5 text-sm text-rose-700 dark:text-rose-300">
                                {Object.entries(formProduk.errors).map(([kolom, pesan]) => (
                                    <li key={kolom}>{pesan}</li>
                                ))}
                            </ul>
                        )}
                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setModalProdukTerbuka(false)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={formProduk.processing}
                                className="min-h-[42px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                {produkEdit ? 'Simpan Perubahan' : 'Simpan Produk'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <ModalScannerBarcode
                terbuka={scannerTerbuka}
                onTutup={() => setScannerTerbuka(false)}
                onTerbaca={(kode) => formProduk.setData('barcode', kode)}
                judul="Scan Barcode Kemasan Produk"
            />
        </AuthenticatedLayout>
    );
}
