<?php

namespace App\Http\Controllers;

use App\Enums\StatusPenjualan;
use App\Models\Penjualan;
use App\Services\LayananLaporan;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class LaporanPenjualanController extends Controller
{
    public function __construct(
        private readonly LayananLaporan $layananLaporan,
    ) {}

    public function index(Request $request): Response
    {
        $periode = $request->query('periode', 'harian');
        if (! in_array($periode, ['harian', 'mingguan', 'bulanan', 'kustom'], true)) {
            $periode = 'harian';
        }

        [$mulai, $selesai] = $this->layananLaporan->tentukanRentangTanggal(
            $periode,
            $request->query('tanggal_mulai'),
            $request->query('tanggal_selesai'),
        );

        $laporan = $this->layananLaporan->laporanPenjualan($mulai, $selesai);

        return Inertia::render('Laporan/Index', [
            ...$laporan,
            'filter' => [
                'periode' => $periode,
                'tanggal_mulai' => $mulai,
                'tanggal_selesai' => $selesai,
            ],
        ]);
    }

    public function eksporCsv(Request $request): StreamedResponse
    {
        $periode = $request->query('periode', 'harian');
        [$mulai, $selesai] = $this->layananLaporan->tentukanRentangTanggal(
            $periode,
            $request->query('tanggal_mulai'),
            $request->query('tanggal_selesai'),
        );

        $awal = Carbon::parse($mulai)->startOfDay();
        $akhir = Carbon::parse($selesai)->endOfDay();

        $baris = Penjualan::query()
            ->with(['kasir:id,name', 'pembayaran'])
            ->where('status', StatusPenjualan::Selesai)
            ->whereBetween('waktu_transaksi', [$awal, $akhir])
            ->orderBy('waktu_transaksi')
            ->get();

        $namaFile = "laporan-penjualan-{$mulai}-sd-{$selesai}.csv";

        return response()->streamDownload(function () use ($baris) {
            $out = fopen('php://output', 'w');
            fputcsv($out, ['Kode Transaksi', 'Waktu', 'Kasir', 'Metode', 'Subtotal', 'Diskon', 'Total Akhir', 'Total HPP', 'Laba Kotor']);
            foreach ($baris as $item) {
                fputcsv($out, [
                    $item->kode_transaksi,
                    $item->waktu_transaksi->format('Y-m-d H:i:s'),
                    $item->kasir?->name ?? '-',
                    $item->pembayaran?->metode?->label() ?? '-',
                    $item->subtotal,
                    $item->diskon,
                    $item->total_akhir,
                    $item->total_hpp,
                    $item->total_akhir - $item->total_hpp,
                ]);
            }
            fclose($out);
        }, $namaFile, [
            'Content-Type' => 'text/csv; charset=UTF-8',
        ]);
    }
}
