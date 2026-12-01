<?php

namespace App\Services;

use App\Enums\JenisTransaksiKeuangan;
use App\Models\Penjualan;
use App\Models\TransaksiKeuangan;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class LayananKeuangan
{
    public function __construct(
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function catatTransaksi(User $pencatat, array $data): TransaksiKeuangan
    {
        return DB::transaction(function () use ($pencatat, $data) {
            $jenis = $data['jenis'] instanceof JenisTransaksiKeuangan
                ? $data['jenis']
                : JenisTransaksiKeuangan::from($data['jenis']);

            $transaksi = TransaksiKeuangan::query()->create([
                'kode_keuangan' => $this->buatKodeUnik(),
                'jenis' => $jenis,
                'kategori' => trim($data['kategori']),
                'nominal' => (int) $data['nominal'],
                'tanggal_transaksi' => $data['tanggal_transaksi'],
                'penjualan_id' => $data['penjualan_id'] ?? null,
                'pencatat_id' => $pencatat->id,
                'keterangan' => $data['keterangan'] ?? null,
            ]);

            $this->layananAktivitas->catat(
                $pencatat,
                'keuangan',
                'catat_keuangan',
                "Mencatat {$jenis->label()} ({$transaksi->kategori}) sebesar Rp ".number_format($transaksi->nominal, 0, ',', '.'),
                $transaksi,
                [
                    'kode_keuangan' => $transaksi->kode_keuangan,
                    'jenis' => $jenis->value,
                    'nominal' => $transaksi->nominal,
                ],
            );

            return $transaksi;
        });
    }

    public function catatPemasukanPenjualan(Penjualan $penjualan, User $pencatat): TransaksiKeuangan
    {
        return DB::transaction(function () use ($penjualan, $pencatat) {
            $sudahAda = TransaksiKeuangan::query()
                ->where('penjualan_id', $penjualan->id)
                ->lockForUpdate()
                ->first();

            if ($sudahAda) {
                return $sudahAda;
            }

            return TransaksiKeuangan::query()->create([
                'kode_keuangan' => $this->buatKodeUnik(),
                'jenis' => JenisTransaksiKeuangan::Pemasukan,
                'kategori' => 'Penjualan POS',
                'nominal' => $penjualan->total_akhir,
                'tanggal_transaksi' => $penjualan->waktu_transaksi->toDateString(),
                'penjualan_id' => $penjualan->id,
                'pencatat_id' => $pencatat->id,
                'keterangan' => "Pemasukan otomatis transaksi {$penjualan->kode_transaksi}",
            ]);
        });
    }

    private function buatKodeUnik(): string
    {
        do {
            $kode = 'KEU-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));
        } while (TransaksiKeuangan::query()->where('kode_keuangan', $kode)->exists());

        return $kode;
    }
}
