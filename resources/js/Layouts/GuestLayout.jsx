import { usePage } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    const { pengaturanKoperasi } = usePage().props;

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#f8faf9] px-3 py-6 dark:bg-slate-950 sm:px-4 sm:py-8">
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
                <div className="mb-6 text-center">
                    <img
                        src="/images/logo.webp"
                        alt="Logo Pondok Pesantren Al-Anwar"
                        className="mx-auto mb-3 h-16 w-16 object-contain"
                    />
                    <img
                        src="/images/logoarab.webp"
                        alt="Al-Ma'had Al-Anwar"
                        className="mx-auto mb-2 h-6 w-auto object-contain"
                    />
                    <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                        {pengaturanKoperasi?.nama_koperasi || 'Kopontren Al-Anwar'}
                    </h1>
                </div>

                {children}
            </div>
        </div>
    );
}
