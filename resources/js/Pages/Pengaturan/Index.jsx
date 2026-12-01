import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm } from '@inertiajs/react';

export default function PengaturanIndex({ pengaturan }) {
    const { data, setData, put, processing, errors } = useForm({
        nama_koperasi: pengaturan.nama_koperasi || '',
        subjudul: pengaturan.subjudul || '',
        alamat: pengaturan.alamat || '',
        telepon: pengaturan.telepon || '',
        email: pengaturan.email || '',
        lebar_kertas_struk: pengaturan.lebar_kertas_struk || '58mm',
        header_struk: pengaturan.header_struk || '',
        footer_struk: pengaturan.footer_struk || '',
        tampilkan_logo_struk: Boolean(pengaturan.tampilkan_logo_struk),
        tampilkan_kasir_struk: Boolean(pengaturan.tampilkan_kasir_struk),
        info_rekening_transfer: pengaturan.info_rekening_transfer || '',
        info_qris: pengaturan.info_qris || '',
        ambang_stok_menipis_default: pengaturan.ambang_stok_menipis_default ?? 5,
    });

    const simpan = (e) => {
        e.preventDefault();
        put(route('pengaturan.update'), { preserveScroll: true });
    };

    return (
        <AuthenticatedLayout judul="Pengaturan Koperasi & Struk">
            <Head title="Pengaturan" />

            <form onSubmit={simpan} className="max-w-4xl space-y-5 sm:space-y-6">
                <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        Identitas Koperasi
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Nama Koperasi
                            </label>
                            <input
                                type="text"
                                value={data.nama_koperasi}
                                onChange={(e) => setData('nama_koperasi', e.target.value)}
                                className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                            />
                            {errors.nama_koperasi && (
                                <p className="mt-1 text-xs text-rose-600">
                                    {errors.nama_koperasi}
                                </p>
                            )}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Subjudul / Unit
                            </label>
                            <input
                                type="text"
                                value={data.subjudul}
                                onChange={(e) => setData('subjudul', e.target.value)}
                                className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Telepon
                            </label>
                            <input
                                type="text"
                                value={data.telepon}
                                onChange={(e) => setData('telepon', e.target.value)}
                                className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Email
                            </label>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                            />
                        </div>

                        <div className="sm:col-span-2">
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Alamat
                            </label>
                            <textarea
                                rows={2}
                                value={data.alamat}
                                onChange={(e) => setData('alamat', e.target.value)}
                                className="mt-1 w-full rounded-lg text-sm"
                            />
                        </div>
                    </div>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                    <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                        Konfigurasi Struk & Pembayaran
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Lebar Kertas Printer Thermal
                            </label>
                            <select
                                value={data.lebar_kertas_struk}
                                onChange={(e) =>
                                    setData('lebar_kertas_struk', e.target.value)
                                }
                                className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                            >
                                <option value="58mm">58 mm</option>
                                <option value="80mm">80 mm</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Ambang Stok Menipis Default
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={data.ambang_stok_menipis_default}
                                onChange={(e) =>
                                    setData('ambang_stok_menipis_default', e.target.value)
                                }
                                className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Catatan Header Struk
                            </label>
                            <textarea
                                rows={2}
                                value={data.header_struk}
                                onChange={(e) => setData('header_struk', e.target.value)}
                                className="mt-1 w-full rounded-lg text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                Catatan Footer Struk
                            </label>
                            <textarea
                                rows={2}
                                value={data.footer_struk}
                                onChange={(e) => setData('footer_struk', e.target.value)}
                                className="mt-1 w-full rounded-lg text-sm"
                            />
                        </div>

                        <div className="flex flex-wrap gap-6 sm:col-span-2">
                            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    checked={data.tampilkan_kasir_struk}
                                    onChange={(e) =>
                                        setData('tampilkan_kasir_struk', e.target.checked)
                                    }
                                    className="rounded"
                                />
                                <span>Tampilkan nama kasir pada struk</span>
                            </label>
                        </div>
                    </div>
                </section>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={processing}
                        className="min-h-[44px] w-full rounded-lg bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 sm:w-auto"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                    </button>
                </div>
            </form>
        </AuthenticatedLayout>
    );
}
