import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatWaktu } from '@/lib/format';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Edit3, KeyRound, Plus, X } from 'lucide-react';
import { useState } from 'react';

export default function PenggunaIndex({ daftarPengguna = [], daftarPeran = [] }) {
    const { auth } = usePage().props;
    const [modalAkunTerbuka, setModalAkunTerbuka] = useState(false);
    const [modalResetTerbuka, setModalResetTerbuka] = useState(false);
    const [akunEdit, setAkunEdit] = useState(null);
    const [akunReset, setAkunReset] = useState(null);

    const formAkun = useForm({
        name: '',
        nama_pengguna: '',
        email: '',
        peran: 'kasir',
        aktif: true,
        password: '',
        password_confirmation: '',
    });

    const formReset = useForm({
        password: '',
        password_confirmation: '',
    });

    const bukaTambah = () => {
        setAkunEdit(null);
        formAkun.setData({
            name: '',
            nama_pengguna: '',
            email: '',
            peran: 'kasir',
            aktif: true,
            password: '',
            password_confirmation: '',
        });
        formAkun.clearErrors();
        setModalAkunTerbuka(true);
    };

    const bukaEdit = (akun) => {
        setAkunEdit(akun);
        formAkun.setData({
            name: akun.name,
            nama_pengguna: akun.nama_pengguna || '',
            email: akun.email,
            peran: akun.peran,
            aktif: Boolean(akun.aktif),
            password: '',
            password_confirmation: '',
        });
        formAkun.clearErrors();
        setModalAkunTerbuka(true);
    };

    const simpanAkun = (e) => {
        e.preventDefault();
        if (akunEdit) {
            formAkun.put(route('pengguna.update', akunEdit.id), {
                preserveScroll: true,
                onSuccess: () => setModalAkunTerbuka(false),
            });
        } else {
            formAkun.post(route('pengguna.store'), {
                preserveScroll: true,
                onSuccess: () => setModalAkunTerbuka(false),
            });
        }
    };

    const bukaResetPassword = (akun) => {
        setAkunReset(akun);
        formReset.reset();
        formReset.clearErrors();
        setModalResetTerbuka(true);
    };

    const kirimResetPassword = (e) => {
        e.preventDefault();
        if (!akunReset) return;
        formReset.patch(route('pengguna.reset-password', akunReset.id), {
            preserveScroll: true,
            onSuccess: () => setModalResetTerbuka(false),
        });
    };

    return (
        <AuthenticatedLayout
            judul="Manajemen Akun"
            aksiKanan={
                <button
                    type="button"
                    onClick={bukaTambah}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Akun
                </button>
            }
        >
            <Head title="Manajemen Akun" />

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                {/* Tampilan Mobile */}
                <div className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                    {daftarPengguna.map((akun) => (
                        <div key={akun.id} className="space-y-2.5 p-4">
                            <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                                        {akun.name}
                                        {auth?.user?.id === akun.id && (
                                            <span className="ml-1.5 text-xs font-normal text-slate-400 dark:text-slate-500">
                                                (Anda)
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                        {akun.nama_pengguna || '-'} · {akun.email}
                                    </div>
                                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        Login: {formatWaktu(akun.terakhir_login_pada)}
                                    </div>
                                </div>
                                <div className="flex shrink-0 flex-col items-end gap-1">
                                    <span
                                        className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                                            akun.aktif
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300'
                                        }`}
                                    >
                                        {akun.aktif ? 'Aktif' : 'Nonaktif'}
                                    </span>
                                    <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        {akun.peran === 'admin' ? 'Administrator' : 'Kasir'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                                <button
                                    type="button"
                                    onClick={() => bukaEdit(akun)}
                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    <Edit3 className="h-3.5 w-3.5" />
                                    Edit
                                </button>
                                <button
                                    type="button"
                                    onClick={() => bukaResetPassword(akun)}
                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                >
                                    <KeyRound className="h-3.5 w-3.5" />
                                    Reset Sandi
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Tampilan Desktop */}
                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/70 dark:text-slate-300">
                            <tr>
                                <th className="px-4 py-3">Nama</th>
                                <th className="px-4 py-3">Username</th>
                                <th className="px-4 py-3">Email</th>
                                <th className="px-4 py-3">Peran</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Login Terakhir</th>
                                <th className="px-4 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {daftarPengguna.map((akun) => (
                                <tr
                                    key={akun.id}
                                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                >
                                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                                        {akun.name}
                                        {auth?.user?.id === akun.id && (
                                            <span className="ml-2 text-xs text-slate-400 dark:text-slate-500">
                                                (Anda)
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                        {akun.nama_pengguna || '-'}
                                    </td>
                                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                                        {akun.email}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="inline-flex rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                            {akun.peran === 'admin' ? 'Administrator' : 'Kasir'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span
                                            className={`inline-flex rounded-md border px-2 py-0.5 text-xs font-medium ${
                                                akun.aktif
                                                    ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800/70 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                    : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-300'
                                            }`}
                                        >
                                            {akun.aktif ? 'Aktif' : 'Nonaktif'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                                        {formatWaktu(akun.terakhir_login_pada)}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex justify-end gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => bukaEdit(akun)}
                                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <Edit3 className="h-3.5 w-3.5" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => bukaResetPassword(akun)}
                                                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <KeyRound className="h-3.5 w-3.5" />
                                                Reset Sandi
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Tambah / Edit Akun */}
            {modalAkunTerbuka && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={simpanAkun}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                {akunEdit ? 'Edit Akun' : 'Tambah Akun'}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalAkunTerbuka(false)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Nama Lengkap
                                </label>
                                <input
                                    type="text"
                                    value={formAkun.data.name}
                                    onChange={(e) => formAkun.setData('name', e.target.value)}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {formAkun.errors.name && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formAkun.errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Username
                                </label>
                                <input
                                    type="text"
                                    value={formAkun.data.nama_pengguna}
                                    onChange={(e) =>
                                        formAkun.setData('nama_pengguna', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {formAkun.errors.nama_pengguna && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formAkun.errors.nama_pengguna}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Email
                                </label>
                                <input
                                    type="email"
                                    value={formAkun.data.email}
                                    onChange={(e) => formAkun.setData('email', e.target.value)}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {formAkun.errors.email && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formAkun.errors.email}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Peran
                                </label>
                                <select
                                    value={formAkun.data.peran}
                                    onChange={(e) => formAkun.setData('peran', e.target.value)}
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                >
                                    {daftarPeran.map((p) => (
                                        <option key={p.nilai} value={p.nilai}>
                                            {p.label}
                                        </option>
                                    ))}
                                </select>
                                {formAkun.errors.peran && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formAkun.errors.peran}
                                    </p>
                                )}
                            </div>

                            {!akunEdit && (
                                <>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                            Kata Sandi
                                        </label>
                                        <input
                                            type="password"
                                            value={formAkun.data.password}
                                            onChange={(e) =>
                                                formAkun.setData('password', e.target.value)
                                            }
                                            className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                        />
                                        {formAkun.errors.password && (
                                            <p className="mt-1 text-xs text-rose-600">
                                                {formAkun.errors.password}
                                            </p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                            Konfirmasi Kata Sandi
                                        </label>
                                        <input
                                            type="password"
                                            value={formAkun.data.password_confirmation}
                                            onChange={(e) =>
                                                formAkun.setData(
                                                    'password_confirmation',
                                                    e.target.value,
                                                )
                                            }
                                            className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                        />
                                    </div>
                                </>
                            )}

                            <label className="flex cursor-pointer items-center gap-2 pt-1 text-sm text-slate-700 dark:text-slate-300">
                                <input
                                    type="checkbox"
                                    checked={formAkun.data.aktif}
                                    onChange={(e) =>
                                        formAkun.setData('aktif', e.target.checked)
                                    }
                                    className="rounded"
                                />
                                <span>Akun aktif</span>
                            </label>
                            {formAkun.errors.aktif && (
                                <p className="text-xs text-rose-600">{formAkun.errors.aktif}</p>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setModalAkunTerbuka(false)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={formAkun.processing}
                                className="min-h-[42px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Simpan
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Modal Reset Password */}
            {modalResetTerbuka && akunReset && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <form
                        onSubmit={kirimResetPassword}
                        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                Reset Kata Sandi: {akunReset.name}
                            </h3>
                            <button
                                type="button"
                                onClick={() => setModalResetTerbuka(false)}
                                className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="mt-4 space-y-3.5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Kata Sandi Baru
                                </label>
                                <input
                                    type="password"
                                    value={formReset.data.password}
                                    onChange={(e) =>
                                        formReset.setData('password', e.target.value)
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                                {formReset.errors.password && (
                                    <p className="mt-1 text-xs text-rose-600">
                                        {formReset.errors.password}
                                    </p>
                                )}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                                    Konfirmasi Kata Sandi Baru
                                </label>
                                <input
                                    type="password"
                                    value={formReset.data.password_confirmation}
                                    onChange={(e) =>
                                        formReset.setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 min-h-[42px] w-full rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => setModalResetTerbuka(false)}
                                className="min-h-[42px] rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={formReset.processing}
                                className="min-h-[42px] rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                Simpan Kata Sandi
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
