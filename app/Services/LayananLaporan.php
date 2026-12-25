<?php

namespace App\Services;

use App\Enums\JenisTransaksiKeuangan;
use App\Enums\StatusBatch;
use App\Enums\StatusPembayaran;
use App\Enums\StatusPenjualan;
use App\Models\BatchInventaris;
use App\Models\DetailPenjualan;
use App\Models\Pembayaran;
use App\Models\Penjualan;
use App\Models\Produk;
use App\Models\TransaksiKeuangan;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class LayananLaporan
{
    public function ringkasanDashboard(): array
    {
        $hariIni = now()->toDateString();
        $awalBulan = now()->startOfMonth()->toDateString();
        $akhirBulan = now()->endOfMonth()->toDateString();

        $penjualanHariIni = Penjualan::query()
            ->where('status', StatusPenjualan::Selesai)
            ->whereDate('waktu_transaksi', $hariIni)
            ->selectRaw('COUNT(*) as jumlah_transaksi, COALESCE(SUM(total_akhir), 0) as total_omzet, COALESCE(SUM(total_hpp), 0) as total_hpp')
            ->first();

        $pemasukanBulanIni = (int) TransaksiKeuangan::query()
            ->where('jenis', JenisTransaksiKeuangan::Pemasukan)
            ->whereBetween('tanggal_transaksi', [$awalBulan, $akhirBulan])
            ->sum('nominal');

        $pengeluaranBulanIni = (int) TransaksiKeuangan::query()
            ->where('jenis', JenisTransaksiKeuangan::Pengeluaran)
            ->whereBetween('tanggal_transaksi', [$awalBulan, $akhirBulan])
            ->sum('nominal');

        $batchKedaluwarsaDekat = BatchInventaris::query()
            ->where('status', StatusBatch::Aktif)
            ->where('jumlah_sisa', '>', 0)
            ->whereNotNull('tanggal_kedaluwarsa')
            ->where('tanggal_kedaluwarsa', '<=', now()->addDays(30)->toDateString())
            ->count();

        $produkStokMenipis = Produk::query()
            ->with(['kategori', 'satuan'])
            ->aktif()
            ->stokMenipis()
            ->orderBy('stok')
            ->limit(8)
            ->get();

        $penjualanTerbaru = Penjualan::query()
            ->with(['kasir:id,name', 'pembayaran'])
            ->latest('waktu_transaksi')
            ->limit(8)
            ->get();

        $grafik7Hari = [];
        for ($i = 6; $i >= 0; $i--) {
            $tanggal = now()->subDays($i);
            $totalHari = (int) Penjualan::query()
                ->where('status', StatusPenjualan::Selesai)
                ->whereDate('waktu_transaksi', $tanggal->toDateString())
                ->sum('total_akhir');

            $grafik7Hari[] = [
                'tanggal' => $tanggal->translatedFormat('d M'),
                'iso' => $tanggal->toDateString(),
                'total' => $totalHari,
            ];
        }

        return [
            'ringkasan' => [
                'omzet_hari_ini' => (int) ($penjualanHariIni->total_omzet ?? 0),
                'transaksi_hari_ini' => (int) ($penjualanHariIni->jumlah_transaksi ?? 0),
                'laba_kotor_hari_ini' => (int) $penjualanHariIni->total_omzet - (int) $penjualanHariIni->total_hpp,
                'pemasukan_bulan_ini' => $pemasukanBulanIni,
                'pengeluaran_bulan_ini' => $pengeluaranBulanIni,
                'batch_kedaluwarsa_dekat' => $batchKedaluwarsaDekat,
                'jumlah_stok_menipis' => Produk::query()->aktif()->stokMenipis()->count(),
            ],
            'produkStokMenipis' => $produkStokMenipis,
            'penjualanTerbaru' => $penjualanTerbaru,
            'grafik7Hari' => $grafik7Hari,
        ];
    }

    public function tentukanRentangTanggal(string $periode, ?string $tanggalMulai = null, ?string $tanggalSelesai = null): array
    {
        return match ($periode) {
            'mingguan' => [now()->startOfWeek()->toDateString(), now()->endOfWeek()->toDateString()],
            'bulanan' => [now()->startOfMonth()->toDateString(), now()->endOfMonth()->toDateString()],
            'kustom' => [
                $tanggalMulai ?: now()->startOfMonth()->toDateString(),
                $tanggalSelesai ?: now()->toDateString(),
            ],
            default => [now()->toDateString(), now()->toDateString()],
        };
    }

    public function laporanPenjualan(string $mulai, string $selesai): array
    {
        $awal = Carbon::parse($mulai)->startOfDay();
        $akhir = Carbon::parse($selesai)->endOfDay();

        $ringkasan = Penjualan::query()
            ->where('status', StatusPenjualan::Selesai)
            ->whereBetween('waktu_transaksi', [$awal, $akhir])
            ->selectRaw('COUNT(*) as total_transaksi, COALESCE(SUM(subtotal), 0) as total_kotor, COALESCE(SUM(diskon), 0) as total_diskon, COALESCE(SUM(total_akhir), 0) as total_omzet, COALESCE(SUM(total_hpp), 0) as total_hpp')
            ->first();

        $totalOmzet = (int) ($ringkasan->total_omzet ?? 0);
        $totalHpp = (int) ($ringkasan->total_hpp ?? 0);

        $perMetode = Pembayaran::query()
            ->join('penjualan', 'pembayaran.penjualan_id', '=', 'penjualan.id')
            ->where('pembayaran.status', StatusPembayaran::Lunas)
            ->where('penjualan.status', StatusPenjualan::Selesai)
            ->whereBetween('penjualan.waktu_transaksi', [$awal, $akhir])
            ->groupBy('pembayaran.metode')
            ->selectRaw('pembayaran.metode, COUNT(*) as jumlah_transaksi, COALESCE(SUM(pembayaran.nominal_tagihan), 0) as total')
            ->get();

        $produkTerlaris = DetailPenjualan::query()
            ->join('penjualan', 'detail_penjualan.penjualan_id', '=', 'penjualan.id')
            ->where('penjualan.status', StatusPenjualan::Selesai)
            ->whereBetween('penjualan.waktu_transaksi', [$awal, $akhir])
            ->groupBy('detail_penjualan.produk_id', 'detail_penjualan.nama_produk', 'detail_penjualan.satuan_produk')
            ->selectRaw('detail_penjualan.produk_id, detail_penjualan.nama_produk, detail_penjualan.satuan_produk, SUM(detail_penjualan.jumlah) as total_terjual, SUM(detail_penjualan.subtotal) as total_penjualan, SUM(detail_penjualan.subtotal_hpp) as total_hpp')
            ->orderByDesc('total_terjual')
            ->limit(10)
            ->get()
            ->each(function (DetailPenjualan $produk): void {
                $produk->total_laba = (int) $produk->total_penjualan - (int) $produk->total_hpp;
                unset($produk->total_hpp);
            });

        $daftarPenjualan = Penjualan::query()
            ->with(['kasir:id,name', 'pembayaran'])
            ->withCount('detailPenjualan')
            ->whereBetween('waktu_transaksi', [$awal, $akhir])
            ->latest('waktu_transaksi')
            ->paginate(20)
            ->withQueryString();

        return [
            'ringkasan' => [
                'total_transaksi' => (int) ($ringkasan->total_transaksi ?? 0),
                'total_kotor' => (int) ($ringkasan->total_kotor ?? 0),
                'total_diskon' => (int) ($ringkasan->total_diskon ?? 0),
                'total_omzet' => $totalOmzet,
                'total_hpp' => $totalHpp,
                'laba_kotor' => $totalOmzet - $totalHpp,
            ],
            'perMetode' => $perMetode,
            'produkTerlaris' => $produkTerlaris,
            'daftarPenjualan' => $daftarPenjualan,
        ];
    }

    public function ringkasanKeuangan(string $mulai, string $selesai): array
    {
        $totalPemasukan = (int) TransaksiKeuangan::query()
            ->where('jenis', JenisTransaksiKeuangan::Pemasukan)
            ->whereBetween('tanggal_transaksi', [$mulai, $selesai])
            ->sum('nominal');

        $totalPengeluaran = (int) TransaksiKeuangan::query()
            ->where('jenis', JenisTransaksiKeuangan::Pengeluaran)
            ->whereBetween('tanggal_transaksi', [$mulai, $selesai])
            ->sum('nominal');

        $penjualanPeriode = Penjualan::query()
            ->where('status', StatusPenjualan::Selesai)
            ->whereBetween('waktu_transaksi', [Carbon::parse($mulai)->startOfDay(), Carbon::parse($selesai)->endOfDay()])
            ->selectRaw('COALESCE(SUM(total_akhir), 0) as total_omzet, COALESCE(SUM(total_hpp), 0) as total_hpp')
            ->first();

        $omzet = (int) ($penjualanPeriode->total_omzet ?? 0);
        $hpp = (int) ($penjualanPeriode->total_hpp ?? 0);

        return [
            'total_pemasukan' => $totalPemasukan,
            'total_pengeluaran' => $totalPengeluaran,
            'saldo_bersih' => $totalPemasukan - $totalPengeluaran,
            'omzet_penjualan' => $omzet,
            'total_hpp' => $hpp,
            'laba_kotor' => $omzet - $hpp,
        ];
    }
}
