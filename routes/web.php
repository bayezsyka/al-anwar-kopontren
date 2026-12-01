<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\InventarisController;
use App\Http\Controllers\KasirController;
use App\Http\Controllers\KeuanganController;
use App\Http\Controllers\LaporanPenjualanController;
use App\Http\Controllers\LogAktivitasController;
use App\Http\Controllers\MasterData\KategoriKeuanganController;
use App\Http\Controllers\MasterData\KategoriProdukController;
use App\Http\Controllers\MasterData\SatuanProdukController;
use App\Http\Controllers\PembayaranController;
use App\Http\Controllers\PengaturanController;
use App\Http\Controllers\PenggunaController;
use App\Http\Controllers\ProdukController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StrukController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', function (Request $request) {
    $pengguna = $request->user();

    if (! $pengguna) {
        return redirect()->route('login');
    }

    return $pengguna->adalahAdmin()
        ? redirect()->route('dashboard')
        : redirect()->route('kasir.index');
})->name('beranda');

Route::middleware(['auth', 'aktif'])->group(function () {
    // Akses Admin & Kasir: Penjualan (POS), Pembayaran, dan Cetak Struk
    Route::middleware('peran:admin,kasir')->group(function () {
        Route::get('/kasir', [KasirController::class, 'index'])->name('kasir.index');
        Route::get('/kasir/cari-barcode', [KasirController::class, 'cariBarcode'])->name('kasir.cari-barcode');
        Route::post('/kasir/transaksi', [KasirController::class, 'store'])->name('kasir.store');

        Route::get('/pembayaran', [PembayaranController::class, 'index'])->name('pembayaran.index');
        Route::post('/pembayaran/penjualan/{penjualan}', [PembayaranController::class, 'proses'])->name('pembayaran.proses');
        Route::patch('/pembayaran/{pembayaran}/konfirmasi', [PembayaranController::class, 'konfirmasi'])->name('pembayaran.konfirmasi');
        Route::patch('/pembayaran/{pembayaran}/batalkan', [PembayaranController::class, 'batalkan'])->name('pembayaran.batalkan');

        Route::get('/struk/{penjualan}', [StrukController::class, 'show'])->name('struk.show');

        Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    });

    // Akses Khusus Admin: Seluruh modul manajemen & laporan
    Route::middleware('peran:admin')->group(function () {
        Route::get('/dashboard', DashboardController::class)->name('dashboard');

        Route::get('/produk', [ProdukController::class, 'index'])->name('produk.index');
        Route::post('/produk', [ProdukController::class, 'store'])->name('produk.store');
        Route::put('/produk/{produk}', [ProdukController::class, 'update'])->name('produk.update');
        Route::delete('/produk/{produk}', [ProdukController::class, 'destroy'])->name('produk.destroy');

        Route::prefix('master-data')->name('master.')->group(function () {
            Route::get('/kategori-produk', [KategoriProdukController::class, 'index'])->name('kategori-produk.index');
            Route::post('/kategori-produk', [KategoriProdukController::class, 'store'])->name('kategori-produk.store');
            Route::put('/kategori-produk/{kategori}', [KategoriProdukController::class, 'update'])->name('kategori-produk.update');
            Route::delete('/kategori-produk/{kategori}', [KategoriProdukController::class, 'destroy'])->name('kategori-produk.destroy');

            Route::get('/satuan-produk', [SatuanProdukController::class, 'index'])->name('satuan-produk.index');
            Route::post('/satuan-produk', [SatuanProdukController::class, 'store'])->name('satuan-produk.store');
            Route::put('/satuan-produk/{satuan}', [SatuanProdukController::class, 'update'])->name('satuan-produk.update');
            Route::delete('/satuan-produk/{satuan}', [SatuanProdukController::class, 'destroy'])->name('satuan-produk.destroy');

            Route::get('/kategori-keuangan', [KategoriKeuanganController::class, 'index'])->name('kategori-keuangan.index');
            Route::post('/kategori-keuangan', [KategoriKeuanganController::class, 'store'])->name('kategori-keuangan.store');
            Route::put('/kategori-keuangan/{kategoriKeuangan}', [KategoriKeuanganController::class, 'update'])->name('kategori-keuangan.update');
            Route::delete('/kategori-keuangan/{kategoriKeuangan}', [KategoriKeuanganController::class, 'destroy'])->name('kategori-keuangan.destroy');
        });

        Route::get('/inventaris', [InventarisController::class, 'index'])->name('inventaris.index');
        Route::post('/inventaris/mutasi', [InventarisController::class, 'store'])->name('inventaris.store');
        Route::post('/inventaris/restok', [InventarisController::class, 'restok'])->name('inventaris.restok');
        Route::post('/inventaris/transfer', [InventarisController::class, 'transfer'])->name('inventaris.transfer');
        Route::post('/inventaris/status-batch', [InventarisController::class, 'tandaiStatus'])->name('inventaris.status-batch');
        Route::get('/inventaris/rekomendasi-transfer/{produk}', [InventarisController::class, 'rekomendasiTransfer'])->name('inventaris.rekomendasi-transfer');

        Route::get('/laporan-penjualan', [LaporanPenjualanController::class, 'index'])->name('laporan.index');
        Route::get('/laporan-penjualan/ekspor', [LaporanPenjualanController::class, 'eksporCsv'])->name('laporan.ekspor');

        Route::get('/keuangan', [KeuanganController::class, 'index'])->name('keuangan.index');
        Route::post('/keuangan', [KeuanganController::class, 'store'])->name('keuangan.store');
        Route::delete('/keuangan/{transaksiKeuangan}', [KeuanganController::class, 'destroy'])->name('keuangan.destroy');

        Route::get('/pengguna', [PenggunaController::class, 'index'])->name('pengguna.index');
        Route::post('/pengguna', [PenggunaController::class, 'store'])->name('pengguna.store');
        Route::put('/pengguna/{pengguna}', [PenggunaController::class, 'update'])->name('pengguna.update');
        Route::patch('/pengguna/{pengguna}/reset-password', [PenggunaController::class, 'resetPassword'])->name('pengguna.reset-password');

        Route::get('/log-aktivitas', [LogAktivitasController::class, 'index'])->name('aktivitas.index');

        Route::get('/pengaturan', [PengaturanController::class, 'index'])->name('pengaturan.index');
        Route::put('/pengaturan', [PengaturanController::class, 'update'])->name('pengaturan.update');
    });
});

require __DIR__.'/auth.php';
