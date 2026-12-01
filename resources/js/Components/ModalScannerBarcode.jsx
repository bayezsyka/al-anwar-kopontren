import { useScannerBarcode } from '@/hooks/useScannerBarcode';
import { Camera, Flashlight, RefreshCw, X } from 'lucide-react';
import { useEffect } from 'react';

export default function ModalScannerBarcode({
    terbuka,
    onTutup,
    onTerbaca,
    judul = 'Scan Barcode Produk',
}) {
    const elementId = 'kopontren-barcode-reader';

    const {
        daftarKamera,
        errorScanner,
        flashAktif,
        gantiKamera,
        hentikanScanner,
        mulaiScanner,
        sedangMemulai,
        toggleFlash,
    } = useScannerBarcode({
        elementId,
        onScan: (kode) => {
            onTerbaca?.(kode);
            void hentikanScanner();
            onTutup?.();
        },
    });

    useEffect(() => {
        if (terbuka) {
            void mulaiScanner();
        } else {
            void hentikanScanner();
        }
    }, [terbuka]);

    if (!terbuka) {
        return null;
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
            <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:p-5">
                <div className="mb-4 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Camera className="h-5 w-5 text-emerald-700 dark:text-emerald-400" />
                        <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                            {judul}
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            void hentikanScanner();
                            onTutup?.();
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-950 dark:border-slate-800">
                    <div id={elementId} className="min-h-[260px] w-full" />
                </div>

                {sedangMemulai && (
                    <div className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                        Menyalakan kamera...
                    </div>
                )}

                {errorScanner && (
                    <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                        {errorScanner}
                    </div>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        {daftarKamera.length > 1 && (
                            <button
                                type="button"
                                onClick={gantiKamera}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                            >
                                <RefreshCw className="h-3.5 w-3.5" />
                                Ganti Kamera
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={toggleFlash}
                            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                flashAktif
                                    ? 'border-amber-500 bg-amber-500 text-white'
                                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                            }`}
                        >
                            <Flashlight className="h-3.5 w-3.5" />
                            Flash
                        </button>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            void hentikanScanner();
                            onTutup?.();
                        }}
                        className="min-h-[40px] rounded-lg border border-slate-200 px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                        Tutup
                    </button>
                </div>
            </div>
        </div>
    );
}
