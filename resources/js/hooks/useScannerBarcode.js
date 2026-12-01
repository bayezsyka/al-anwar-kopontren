import { useCallback, useEffect, useRef, useState } from 'react';

function deskripsiErrorKamera(error) {
    const pesan = error instanceof Error ? error.message : String(error ?? '');
    const normal = pesan.toLowerCase();

    if (
        normal.includes('notallowed') ||
        normal.includes('permission') ||
        normal.includes('denied')
    ) {
        return 'Izin kamera ditolak. Izinkan akses kamera pada pengaturan browser lalu coba lagi.';
    }

    if (
        normal.includes('notfound') ||
        normal.includes('requested device not found')
    ) {
        return 'Kamera tidak ditemukan pada perangkat ini.';
    }

    if (
        normal.includes('notreadable') ||
        normal.includes('could not start video')
    ) {
        return 'Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.';
    }

    return pesan || 'Gagal mengakses kamera.';
}

export function useScannerBarcode({ elementId, onScan }) {
    const [sedangScan, setSedangScan] = useState(false);
    const [sedangMemulai, setSedangMemulai] = useState(false);
    const [errorScanner, setErrorScanner] = useState(null);
    const [daftarKamera, setDaftarKamera] = useState([]);
    const [indeksKamera, setIndeksKamera] = useState(0);
    const [flashAktif, setFlashAktif] = useState(false);

    const scannerRef = useRef(null);
    const operasiRef = useRef(0);
    const onScanRef = useRef(onScan);
    onScanRef.current = onScan;

    const mendukungKameraLive =
        typeof window !== 'undefined' &&
        window.isSecureContext &&
        Boolean(navigator.mediaDevices?.getUserMedia);

    const muatLibrary = async () => {
        const { Html5Qrcode, Html5QrcodeSupportedFormats } = await import(
            'html5-qrcode'
        );

        return {
            Html5Qrcode,
            formats: [
                Html5QrcodeSupportedFormats.EAN_13,
                Html5QrcodeSupportedFormats.EAN_8,
                Html5QrcodeSupportedFormats.UPC_A,
                Html5QrcodeSupportedFormats.UPC_E,
                Html5QrcodeSupportedFormats.CODE_128,
                Html5QrcodeSupportedFormats.CODE_39,
                Html5QrcodeSupportedFormats.CODE_93,
                Html5QrcodeSupportedFormats.ITF,
                Html5QrcodeSupportedFormats.CODABAR,
                Html5QrcodeSupportedFormats.QR_CODE,
            ],
        };
    };

    const hentikanScanner = useCallback(async () => {
        operasiRef.current += 1;
        const aktif = scannerRef.current;
        scannerRef.current = null;
        setSedangScan(false);
        setSedangMemulai(false);
        setFlashAktif(false);

        if (!aktif) return;

        try {
            if (aktif.isScanning) {
                await aktif.stop();
            }
        } catch {
            // Abaikan kegagalan cleanup driver kamera
        }

        try {
            aktif.clear();
        } catch {
            // Elemen DOM mungkin sudah dilepas
        }
    }, []);

    const jalankanKamera = async (instance, cameraId, opId) => {
        await instance.start(
            cameraId,
            {
                fps: 8,
                qrbox: (width, height) => ({
                    width: Math.floor(width * 0.85),
                    height: Math.floor(Math.min(height * 0.45, width * 0.38)),
                }),
            },
            (decodedText) => onScanRef.current?.(decodedText),
            () => undefined,
        );

        if (opId !== operasiRef.current || scannerRef.current !== instance) {
            await instance.stop().catch(() => undefined);
            instance.clear();
        }
    };

    const mulaiScanner = useCallback(async () => {
        if (sedangMemulai || scannerRef.current?.isScanning) return;

        setErrorScanner(null);

        if (!mendukungKameraLive) {
            setErrorScanner(
                typeof window !== 'undefined' && window.isSecureContext
                    ? 'Browser ini tidak menyediakan akses kamera langsung.'
                    : 'Kamera langsung memerlukan konteks aman (HTTPS atau localhost).',
            );
            return;
        }

        const opId = ++operasiRef.current;
        setSedangMemulai(true);
        setSedangScan(true);

        // Tunggu satu frame agar container elementId terpasang di DOM
        await new Promise((resolve) => setTimeout(resolve, 50));

        try {
            const { Html5Qrcode, formats } = await muatLibrary();
            if (opId !== operasiRef.current) return;

            const instance = new Html5Qrcode(elementId, {
                formatsToSupport: formats,
                useBarCodeDetectorIfSupported: true,
                verbose: false,
            });
            scannerRef.current = instance;

            const perangkat = await Html5Qrcode.getCameras();
            if (opId !== operasiRef.current) return;
            if (!perangkat || perangkat.length === 0) {
                throw new Error('Kamera tidak ditemukan pada perangkat ini.');
            }

            setDaftarKamera(perangkat);
            const indeksBelakang = perangkat.findIndex((cam) =>
                /back|rear|environment|belakang/i.test(cam.label),
            );
            const indeksDipilih =
                indeksBelakang >= 0 ? indeksBelakang : perangkat.length - 1;
            setIndeksKamera(indeksDipilih);

            await jalankanKamera(instance, perangkat[indeksDipilih].id, opId);
        } catch (error) {
            if (opId === operasiRef.current) {
                setErrorScanner(deskripsiErrorKamera(error));
                await hentikanScanner();
            }
        } finally {
            if (opId === operasiRef.current) {
                setSedangMemulai(false);
            }
        }
    }, [elementId, hentikanScanner, mendukungKameraLive, sedangMemulai]);

    const gantiKamera = useCallback(async () => {
        const aktif = scannerRef.current;
        if (sedangMemulai || !aktif?.isScanning || daftarKamera.length <= 1) return;

        const opId = ++operasiRef.current;
        setSedangMemulai(true);
        setErrorScanner(null);
        const indeksBerikut = (indeksKamera + 1) % daftarKamera.length;
        setIndeksKamera(indeksBerikut);

        try {
            await aktif.stop();
            if (opId !== operasiRef.current || scannerRef.current !== aktif) {
                aktif.clear();
                return;
            }
            await jalankanKamera(aktif, daftarKamera[indeksBerikut].id, opId);
        } catch (error) {
            if (opId === operasiRef.current) {
                setErrorScanner(deskripsiErrorKamera(error));
                await hentikanScanner();
            }
        } finally {
            if (opId === operasiRef.current) {
                setSedangMemulai(false);
            }
        }
    }, [daftarKamera, hentikanScanner, indeksKamera, sedangMemulai]);

    const toggleFlash = useCallback(async () => {
        const aktif = scannerRef.current;
        if (!aktif?.isScanning) return;

        try {
            const kapabilitas = aktif.getRunningTrackCapabilities();
            if (!kapabilitas?.torch) {
                setErrorScanner('Lampu flash tidak tersedia pada kamera ini.');
                return;
            }

            const statusBaru = !flashAktif;
            await aktif.applyVideoConstraints({
                advanced: [{ torch: statusBaru }],
            });
            setFlashAktif(statusBaru);
        } catch {
            setErrorScanner('Lampu flash tidak dapat diaktifkan.');
            setFlashAktif(false);
        }
    }, [flashAktif]);

    useEffect(() => {
        return () => {
            void hentikanScanner();
        };
    }, [hentikanScanner]);

    return {
        daftarKamera,
        errorScanner,
        flashAktif,
        gantiKamera,
        hentikanScanner,
        mendukungKameraLive,
        mulaiScanner,
        sedangMemulai,
        sedangScan,
        toggleFlash,
    };
}
