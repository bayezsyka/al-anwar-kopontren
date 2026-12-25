import ModalScannerBarcode from '@/Components/ModalScannerBarcode';
import KasirLayout from '@/Layouts/KasirLayout';
import {
    buatUuidKlien,
    formatRupiah,
    formatWaktu,
    infoStatusPembayaran,
    labelMetodePembayaran,
} from '@/lib/format';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    Barcode,
    Camera,
    CheckCircle2,
    Minus,
    Package,
    Plus,
    Printer,
    Search,
    ShoppingCart,
    Trash2,
    X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function KasirIndex({
    daftarProduk = [],
    daftarKategori = [],
    penjualanTerbaru = [],
    transaksiTerbaru = null,
}) {
    const inputCariRef = useRef(null);
    const inputDiskonRef = useRef(null);
    const [kataKunci, setKataKunci] = useState('');
    const [kategoriAktif, setKategoriAktif] = useState('');
    const [keranjang, setKeranjang] = useState([]);
    const [pesanBarcode, setPesanBarcode] = useState('');
    const [modalStrukTerbuka, setModalStrukTerbuka] = useState(Boolean(transaksiTerbaru));
    const [scannerTerbuka, setScannerTerbuka] = useState(false);
    const [keranjangMobileTerbuka, setKeranjangMobileTerbuka] = useState(false);
    const [inputDiskonTerbuka, setInputDiskonTerbuka] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        kunci_idempotensi: buatUuidKlien(),
        items: [],
        diskon: 0,
        catatan: '',
        metode_pembayaran: 'tunai',
        nominal_dibayar: 0,
    });

    useEffect(() => {
        if (transaksiTerbaru) {
            setKeranjangMobileTerbuka(false);
            setInputDiskonTerbuka(false);
            setModalStrukTerbuka(true);
            setKeranjang([]);
            reset();
            setData('kunci_idempotensi', buatUuidKlien());
            inputCariRef.current?.focus();
        }
    }, [transaksiTerbaru]);

    const produkTersaring = useMemo(() => {
        const kunci = kataKunci.trim().toLowerCase();
        return daftarProduk.filter((p) => {
            const cocokKategori =
                !kategoriAktif || Number(p.kategori_produk_id) === Number(kategoriAktif);
            if (!cocokKategori) return false;
            if (!kunci) return true;
            return (
                p.nama.toLowerCase().includes(kunci) ||
                (p.kode_sku && p.kode_sku.toLowerCase().includes(kunci)) ||
                (p.barcode && p.barcode.toLowerCase().includes(kunci))
            );
        });
    }, [daftarProduk, kataKunci, kategoriAktif]);

    const subtotal = useMemo(
        () => keranjang.reduce((acc, item) => acc + item.harga_jual * item.jumlah, 0),
        [keranjang],
    );

    const diskon = Math.max(0, Number(data.diskon || 0));
    const diskonTerbuka = inputDiskonTerbuka || diskon > 0 || Boolean(errors.diskon);
    const totalAkhir = Math.max(0, subtotal - diskon);
    const nominalDibayar = Number(data.nominal_dibayar || 0);
    const kembalian =
        data.metode_pembayaran === 'tunai'
            ? Math.max(0, nominalDibayar - totalAkhir)
            : 0;

    useEffect(() => {
        setData(
            'items',
            keranjang.map((item) => ({
                produk_id: item.id,
                jumlah: item.jumlah,
            })),
        );
    }, [keranjang]);

    const stokTersediaDisplay = (produk) =>
        Number(produk.stok_display ?? produk.stok ?? 0);

    const tambahKeKeranjang = (produk) => {
        const stokDisplay = stokTersediaDisplay(produk);
        if (stokDisplay <= 0) {
            const stokGudang = Number(produk.stok_gudang || 0);
            setPesanBarcode(
                stokGudang > 0
                    ? `Stok display ${produk.nama} kosong (gudang tersedia ${stokGudang}).`
                    : `Stok display ${produk.nama} sedang kosong.`,
            );
            return;
        }

        setPesanBarcode('');
        setKeranjang((sebelumnya) => {
            const indeks = sebelumnya.findIndex((i) => i.id === produk.id);
            if (indeks === -1) {
                return [...sebelumnya, { ...produk, stok_display: stokDisplay, jumlah: 1 }];
            }

            const itemSaatIni = sebelumnya[indeks];
            if (itemSaatIni.jumlah >= stokDisplay) {
                setPesanBarcode(`Stok display ${produk.nama} maksimal ${stokDisplay}.`);
                return sebelumnya;
            }

            const salinan = [...sebelumnya];
            salinan[indeks] = {
                ...itemSaatIni,
                jumlah: itemSaatIni.jumlah + 1,
            };
            return salinan;
        });
    };

    const ubahJumlahItem = (produkId, jumlahBaru) => {
        const angka = parseInt(jumlahBaru, 10);
        setKeranjang((sebelumnya) =>
            sebelumnya
                .map((item) => {
                    if (item.id !== produkId) return item;
                    if (Number.isNaN(angka) || angka <= 0) return null;
                    return {
                        ...item,
                        jumlah: Math.min(angka, stokTersediaDisplay(item)),
                    };
                })
                .filter(Boolean),
        );
    };

    const hapusItem = (produkId) => {
        setKeranjang((sebelumnya) => sebelumnya.filter((item) => item.id !== produkId));
    };

    const prosesKodeBarcode = (kodeMentah) => {
        const kode = String(kodeMentah || '').trim().toLowerCase();
        if (!kode) return;

        const cocokPersis = daftarProduk.find(
            (p) =>
                (p.barcode && p.barcode.toLowerCase() === kode) ||
                (p.kode_sku && p.kode_sku.toLowerCase() === kode),
        );

        if (cocokPersis) {
            tambahKeKeranjang(cocokPersis);
            setKataKunci('');
            return;
        }

        setPesanBarcode(`Produk dengan kode "${kodeMentah}" tidak ditemukan.`);
    };

    const handleSubmitBarcode = (e) => {
        e.preventDefault();
        const kode = kataKunci.trim().toLowerCase();
        if (!kode) return;

        const cocokPersis = daftarProduk.find(
            (p) =>
                (p.barcode && p.barcode.toLowerCase() === kode) ||
                (p.kode_sku && p.kode_sku.toLowerCase() === kode),
        );

        if (cocokPersis) {
            tambahKeKeranjang(cocokPersis);
            setKataKunci('');
            return;
        }

        if (produkTersaring.length === 1) {
            tambahKeKeranjang(produkTersaring[0]);
            setKataKunci('');
            return;
        }

        setPesanBarcode('Kode barcode atau SKU tidak ditemukan.');
    };

    const kirimTransaksi = (e) => {
        e.preventDefault();
        if (keranjang.length === 0) return;

        post(route('kasir.store'), {
            preserveScroll: true,
        });
    };

    const pecahanTunai = [totalAkhir, 10000, 20000, 50000, 100000];
    const totalItem = useMemo(
        () => keranjang.reduce((acc, item) => acc + item.jumlah, 0),
        [keranjang],
    );

    return (
        <KasirLayout>
            <Head title="Mode Kasir" />

            <div className="grid items-start gap-4 lg:grid-cols-12 lg:gap-5">
                {/* Panel Kiri: Pencarian, Barcode & Daftar Produk */}
                <div className="min-w-0 space-y-3 pb-24 lg:col-span-7 lg:space-y-4 lg:pb-0 xl:col-span-8">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-4">
                        <form onSubmit={handleSubmitBarcode} className="flex flex-col gap-2 sm:flex-row">
                            <div className="relative min-w-0 flex-1">
                                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                                <input
                                    ref={inputCariRef}
                                    type="text"
                                    value={kataKunci}
                                    onChange={(e) => setKataKunci(e.target.value)}
                                    placeholder="Scan barcode atau ketik nama / SKU produk..."
                                    className="min-h-[44px] w-full rounded-lg pl-9 pr-9 text-sm"
                                    autoFocus
                                />
                                {kataKunci && (
                                    <button
                                        type="button"
                                        onClick={() => setKataKunci('')}
                                        className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    onClick={() => setScannerTerbuka(true)}
                                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-emerald-700 bg-emerald-50 px-3.5 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                                >
                                    <Camera className="h-4 w-4" />
                                    <span>Kamera</span>
                                </button>
                                <button
                                    type="submit"
                                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-emerald-700 dark:hover:bg-emerald-800"
                                >
                                    <Barcode className="h-4 w-4" />
                                    <span>Tambah</span>
                                </button>
                            </div>
                        </form>

                        {pesanBarcode && (
                            <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium text-amber-800 dark:border-amber-800/70 dark:bg-amber-950/60 dark:text-amber-300">
                                {pesanBarcode}
                            </div>
                        )}

                        {/* Filter Kategori */}
                        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                            <button
                                type="button"
                                onClick={() => setKategoriAktif('')}
                                className={`min-h-[38px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                    kategoriAktif === ''
                                        ? 'border-emerald-700 bg-emerald-700 text-white'
                                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                                }`}
                            >
                                Semua
                            </button>
                            {daftarKategori.map((kat) => (
                                <button
                                    key={kat.id}
                                    type="button"
                                    onClick={() => setKategoriAktif(kat.id)}
                                    className={`min-h-[38px] shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                                        Number(kategoriAktif) === kat.id
                                            ? 'border-emerald-700 bg-emerald-700 text-white'
                                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    {kat.nama}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Grid Produk */}
                    {produkTersaring.length === 0 ? (
                        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                            Produk tidak ditemukan.
                        </div>
                    ) : (
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 sm:gap-3 xl:grid-cols-5">
                            {produkTersaring.map((produk) => {
                                const stokDisplay = stokTersediaDisplay(produk);
                                const stokGudang = Number(produk.stok_gudang || 0);
                                const habis = stokDisplay <= 0;
                                const menipis = !habis && stokDisplay <= produk.stok_minimum;
                                const itemDiKeranjang = keranjang.find(
                                    (k) => k.id === produk.id,
                                );
                                return (
                                    <button
                                        key={produk.id}
                                        type="button"
                                        disabled={habis}
                                        onClick={() => tambahKeKeranjang(produk)}
                                        className={`relative flex min-w-0 flex-col justify-between rounded-xl border p-2.5 text-left transition sm:p-3 ${
                                            habis
                                                ? 'cursor-not-allowed border-slate-200 bg-slate-100 opacity-60 dark:border-slate-800 dark:bg-slate-900/50'
                                                : itemDiKeranjang
                                                  ? 'border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600 active:scale-[0.99] dark:border-emerald-500 dark:bg-emerald-950/30'
                                                  : 'border-slate-200 bg-white hover:border-emerald-600 hover:shadow-sm active:scale-[0.99] dark:border-slate-800 dark:bg-slate-900 dark:hover:border-emerald-500'
                                        }`}
                                    >
                                        <div>
                                            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                                                {produk.foto_url ? (
                                                    <img
                                                        src={produk.foto_url}
                                                        alt={produk.nama}
                                                        className="h-full w-full object-cover"
                                                        loading="lazy"
                                                    />
                                                ) : (
                                                    <Package className="h-7 w-7 text-slate-300 dark:text-slate-600" />
                                                )}
                                                <span
                                                    className={`absolute right-1.5 top-1.5 rounded px-1.5 py-0.5 text-[10px] font-semibold tabular-nums shadow-sm sm:text-[11px] ${
                                                        habis
                                                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/90 dark:text-rose-300'
                                                            : menipis
                                                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/90 dark:text-amber-300'
                                                              : 'bg-white/95 text-slate-700 dark:bg-slate-900/90 dark:text-slate-200'
                                                    }`}
                                                >
                                                    {stokDisplay} {produk.satuan?.singkatan}
                                                </span>
                                            </div>
                                            <div className="mt-2 truncate text-[10px] text-slate-400 dark:text-slate-500 sm:text-[11px]">
                                                {produk.kode_sku}
                                            </div>
                                            <div className="mt-0.5 line-clamp-2 text-xs font-semibold text-slate-900 dark:text-slate-100 sm:text-sm">
                                                {produk.nama}
                                            </div>
                                        </div>

                                        <div className="mt-2 flex items-end justify-between gap-1 sm:mt-2.5">
                                            <span className="text-xs font-semibold tabular-nums text-emerald-700 dark:text-emerald-400 sm:text-sm">
                                                {formatRupiah(produk.harga_jual)}
                                            </span>
                                            {itemDiKeranjang ? (
                                                <span className="rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white">
                                                    {itemDiKeranjang.jumlah}x
                                                </span>
                                            ) : (
                                                stokGudang > 0 && (
                                                    <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                                        Gdg:{stokGudang}
                                                    </span>
                                                )
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {/* Ringkasan Transaksi Terakhir */}
                    {penjualanTerbaru.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                            <div className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">
                                Transaksi Terbaru
                            </div>
                            <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                {penjualanTerbaru.slice(0, 5).map((trx) => {
                                    const st = infoStatusPembayaran(trx.pembayaran?.status);
                                    return (
                                        <div
                                            key={trx.id}
                                            className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm"
                                        >
                                            <div className="min-w-0">
                                                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                                                    {trx.kode_transaksi}
                                                </span>
                                                <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                                                    {formatWaktu(trx.waktu_transaksi)} ·{' '}
                                                    {labelMetodePembayaran(trx.pembayaran?.metode)}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={`rounded border px-2 py-0.5 text-xs font-medium ${st.kelas}`}
                                                >
                                                    {st.label}
                                                </span>
                                                <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                                    {formatRupiah(trx.total_akhir)}
                                                </span>
                                                <Link
                                                    href={route('struk.show', trx.id)}
                                                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                                                >
                                                    <Printer className="h-3.5 w-3.5" />
                                                    Struk
                                                </Link>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Panel Kanan: Keranjang & Pembayaran (Drawer Mobile + Sticky Desktop) */}
                <form
                    onSubmit={kirimTransaksi}
                    className={`${
                        keranjangMobileTerbuka
                            ? 'fixed inset-0 z-40 flex flex-col overflow-y-auto bg-white dark:bg-slate-900'
                            : 'hidden'
                    } min-w-0 flex-col lg:sticky lg:top-[4.5rem] lg:col-span-5 lg:flex lg:max-h-[calc(100vh-5.5rem)] lg:overflow-y-auto lg:rounded-xl lg:border lg:border-slate-200 lg:bg-white lg:dark:border-slate-800 lg:dark:bg-slate-900 xl:col-span-4`}
                >
                    <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-4 py-3.5 dark:border-slate-800">
                        <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                            <ShoppingCart className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                            <span>Keranjang ({totalItem})</span>
                        </div>
                        <div className="flex items-center gap-3">
                            {keranjang.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => setKeranjang([])}
                                    className="text-xs font-medium text-rose-600 hover:underline dark:text-rose-400"
                                >
                                    Kosongkan
                                </button>
                            )}
                            <button
                                type="button"
                                onClick={() => setKeranjangMobileTerbuka(false)}
                                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 lg:hidden"
                                aria-label="Tutup keranjang"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    <div className="min-h-[120px] flex-1 divide-y divide-slate-100 overflow-y-auto px-4 py-2 dark:divide-slate-800">
                        {keranjang.length === 0 ? (
                            <div className="py-12 text-center text-sm text-slate-400 dark:text-slate-500">
                                Belum ada produk dipilih.
                            </div>
                        ) : (
                            keranjang.map((item) => (
                                <div key={item.id} className="py-3">
                                    <div className="flex items-start justify-between gap-2.5">
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                                                {item.foto_url ? (
                                                    <img
                                                        src={item.foto_url}
                                                        alt={item.nama}
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : (
                                                    <Package className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                                                )}
                                            </div>
                                            <div className="min-w-0">
                                                <div className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                                    {item.nama}
                                                </div>
                                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                                    {formatRupiah(item.harga_jual)} / {item.satuan?.singkatan}
                                                </div>
                                            </div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => hapusItem(item.id)}
                                            className="p-1 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400"
                                            aria-label="Hapus item"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <div className="mt-2 flex items-center justify-between gap-2">
                                        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    ubahJumlahItem(item.id, item.jumlah - 1)
                                                }
                                                className="inline-flex h-10 w-10 items-center justify-center text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <Minus className="h-3.5 w-3.5" />
                                            </button>
                                            <input
                                                type="number"
                                                min="1"
                                                max={stokTersediaDisplay(item)}
                                                value={item.jumlah}
                                                onChange={(e) =>
                                                    ubahJumlahItem(item.id, e.target.value)
                                                }
                                                className="h-10 w-14 border-0 border-x border-slate-200 text-center text-sm font-semibold focus:ring-0 dark:border-slate-700"
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    ubahJumlahItem(item.id, item.jumlah + 1)
                                                }
                                                className="inline-flex h-10 w-10 items-center justify-center text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                                            >
                                                <Plus className="h-3.5 w-3.5" />
                                            </button>
                                        </div>
                                        <div className="text-sm font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                                            {formatRupiah(item.harga_jual * item.jumlah)}
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    {/* Ringkasan & Pembayaran */}
                    <div className="space-y-4 border-t border-slate-200 p-4 dark:border-slate-800">
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-slate-600 dark:text-slate-400">
                                <span>Subtotal</span>
                                <span className="font-medium tabular-nums">
                                    {formatRupiah(subtotal)}
                                </span>
                            </div>

                            {diskonTerbuka ? (
                                <div className="flex items-center justify-between gap-3">
                                    <label
                                        htmlFor="diskon"
                                        className="text-slate-600 dark:text-slate-400"
                                    >
                                        Diskon (Rp)
                                    </label>
                                    <div className="flex items-center gap-1.5">
                                        <input
                                            ref={inputDiskonRef}
                                            id="diskon"
                                            type="number"
                                            min="0"
                                            max={subtotal}
                                            value={data.diskon}
                                            onChange={(e) => setData('diskon', e.target.value)}
                                            className="min-h-[40px] w-32 rounded-lg text-right text-sm"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setData('diskon', 0);
                                                setInputDiskonTerbuka(false);
                                            }}
                                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                            aria-label="Hapus diskon"
                                            title="Hapus diskon"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-600 dark:text-slate-400">
                                        Diskon
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setInputDiskonTerbuka(true);
                                            setTimeout(() => {
                                                inputDiskonRef.current?.focus();
                                                inputDiskonRef.current?.select();
                                            }, 0);
                                        }}
                                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        <span>Tambah diskon</span>
                                    </button>
                                </div>
                            )}

                            <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900 dark:border-slate-800 dark:text-white">
                                <span>Total Akhir</span>
                                <span className="text-lg tabular-nums text-emerald-700 dark:text-emerald-400">
                                    {formatRupiah(totalAkhir)}
                                </span>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label
                                htmlFor="nominal_dibayar"
                                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                                Uang Tunai Diterima (Rp)
                            </label>
                            <input
                                id="nominal_dibayar"
                                type="number"
                                min="0"
                                value={data.nominal_dibayar}
                                onChange={(e) => setData('nominal_dibayar', e.target.value)}
                                className="min-h-[44px] w-full rounded-lg text-right text-base font-semibold"
                            />
                            <div className="flex flex-wrap gap-1.5">
                                {pecahanTunai.map((nominal, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setData('nominal_dibayar', nominal)}
                                        className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                    >
                                        {idx === 0
                                            ? 'Uang Pas'
                                            : formatRupiah(nominal)}
                                    </button>
                                ))}
                            </div>
                            <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm dark:bg-slate-800/70">
                                <span className="text-slate-600 dark:text-slate-400">
                                    Kembalian
                                </span>
                                <span className="font-semibold tabular-nums text-slate-900 dark:text-white">
                                    {formatRupiah(kembalian)}
                                </span>
                            </div>
                        </div>

                        {(errors.items ||
                            errors.diskon ||
                            errors.nominal_dibayar ||
                            errors.penjualan) && (
                            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                                {errors.items ||
                                    errors.diskon ||
                                    errors.nominal_dibayar ||
                                    errors.penjualan}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={
                                processing ||
                                keranjang.length === 0 ||
                                nominalDibayar < totalAkhir
                            }
                            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-800 dark:disabled:text-slate-500"
                        >
                            {processing ? 'Menyimpan Transaksi...' : 'Proses Transaksi'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Sticky Bottom Bar Mobile untuk Akses Cepat Keranjang & Scan */}
            <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-3 py-2.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 lg:hidden">
                <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                        <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            {totalItem} item dipilih
                        </div>
                        <div className="truncate text-base font-bold tabular-nums text-slate-900 dark:text-white">
                            {formatRupiah(totalAkhir)}
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setScannerTerbuka(true)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-emerald-700 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            aria-label="Scan barcode kamera"
                        >
                            <Camera className="h-5 w-5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setKeranjangMobileTerbuka(true)}
                            className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-700 px-4 text-sm font-semibold text-white shadow-sm hover:bg-emerald-800"
                        >
                            <ShoppingCart className="h-4 w-4" />
                            <span>Bayar</span>
                        </button>
                    </div>
                </div>
            </div>

            <ModalScannerBarcode
                terbuka={scannerTerbuka}
                onTutup={() => setScannerTerbuka(false)}
                onTerbaca={prosesKodeBarcode}
                judul="Scan Barcode ke Keranjang"
            />

            {/* Modal Struk Selesai Transaksi */}
            {modalStrukTerbuka && transaksiTerbaru && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                                <CheckCircle2 className="h-5 w-5" />
                            </div>
                            <div>
                                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                                    Transaksi Berhasil Disimpan
                                </h3>
                                <div className="text-xs text-slate-500 dark:text-slate-400">
                                    {transaksiTerbaru.kode_transaksi}
                                </div>
                            </div>
                        </div>

                        <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/50">
                            <div className="flex justify-between">
                                <span className="text-slate-600 dark:text-slate-400">
                                    Total Tagihan
                                </span>
                                <span className="font-semibold text-slate-900 dark:text-white">
                                    {formatRupiah(transaksiTerbaru.total_akhir)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600 dark:text-slate-400">
                                    Metode
                                </span>
                                <span className="font-medium text-slate-900 dark:text-slate-100">
                                    {labelMetodePembayaran(transaksiTerbaru.pembayaran?.metode)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600 dark:text-slate-400">
                                    Dibayar
                                </span>
                                <span className="text-slate-900 dark:text-slate-100">
                                    {formatRupiah(transaksiTerbaru.pembayaran?.nominal_dibayar)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-600 dark:text-slate-400">
                                    Kembalian
                                </span>
                                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                                    {formatRupiah(transaksiTerbaru.pembayaran?.kembalian)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 grid grid-cols-2 gap-3">
                            <Link
                                href={route('struk.show', transaksiTerbaru.id)}
                                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
                            >
                                <Printer className="h-4 w-4" />
                                Cetak Struk
                            </Link>
                            <button
                                type="button"
                                onClick={() => setModalStrukTerbuka(false)}
                                className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                                Transaksi Baru
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </KasirLayout>
    );
}
