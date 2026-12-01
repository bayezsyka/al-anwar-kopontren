<?php

namespace App\Services;

use App\Enums\JenisMutasiStok;
use App\Enums\LokasiStok;
use App\Enums\StatusBatch;
use App\Models\AlokasiBatchPenjualan;
use App\Models\BatchInventaris;
use App\Models\DetailPenjualan;
use App\Models\MutasiStok;
use App\Models\Penjualan;
use App\Models\Produk;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LayananInventaris
{
    public function __construct(
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function pastikanBatchAwalTersinkron(Produk $produk): void
    {
        if ($produk->stok <= 0 || $produk->batchInventaris()->exists()) {
            return;
        }

        BatchInventaris::query()->create([
            'produk_id' => $produk->id,
            'nomor_batch' => 'BAT-AWAL-'.$produk->id,
            'tanggal_masuk' => now()->toDateString(),
            'tanggal_kedaluwarsa' => null,
            'jumlah_awal' => $produk->stok,
            'jumlah_sisa' => $produk->stok,
            'harga_beli' => $produk->harga_beli,
            'lokasi' => LokasiStok::Display,
            'status' => StatusBatch::Aktif,
        ]);
    }

    public function sinkronkanStokProduk(Produk $produk): int
    {
        $totalAktif = (int) BatchInventaris::query()
            ->where('produk_id', $produk->id)
            ->where('status', StatusBatch::Aktif)
            ->sum('jumlah_sisa');

        $produk->update(['stok' => $totalAktif]);

        return $totalAktif;
    }

    public function restokBatch(
        Produk $produk,
        User $pengguna,
        int $jumlah,
        LokasiStok $lokasi,
        ?string $tanggalKedaluwarsa = null,
        ?int $hargaBeli = null,
        ?string $nomorBatch = null,
        ?string $keterangan = null,
        bool $catatAktivitas = true,
    ): BatchInventaris {
        if ($jumlah <= 0) {
            throw ValidationException::withMessages([
                'jumlah' => 'Jumlah restok harus lebih dari 0.',
            ]);
        }

        return DB::transaction(function () use (
            $produk,
            $pengguna,
            $jumlah,
            $lokasi,
            $tanggalKedaluwarsa,
            $hargaBeli,
            $nomorBatch,
            $keterangan,
            $catatAktivitas,
        ) {
            /** @var Produk $produkTerkunci */
            $produkTerkunci = Produk::query()->lockForUpdate()->findOrFail($produk->id);
            $this->pastikanBatchAwalTersinkron($produkTerkunci);

            $stokSebelum = $produkTerkunci->stok;
            $batch = BatchInventaris::query()->create([
                'produk_id' => $produkTerkunci->id,
                'nomor_batch' => $nomorBatch ? strtoupper(trim($nomorBatch)) : $this->buatNomorBatch(),
                'tanggal_masuk' => now()->toDateString(),
                'tanggal_kedaluwarsa' => $tanggalKedaluwarsa ?: null,
                'jumlah_awal' => $jumlah,
                'jumlah_sisa' => $jumlah,
                'harga_beli' => $hargaBeli ?? $produkTerkunci->harga_beli,
                'lokasi' => $lokasi,
                'status' => StatusBatch::Aktif,
            ]);

            $stokSesudah = $this->sinkronkanStokProduk($produkTerkunci);

            MutasiStok::query()->create([
                'produk_id' => $produkTerkunci->id,
                'batch_inventaris_id' => $batch->id,
                'pengguna_id' => $pengguna->id,
                'jenis' => JenisMutasiStok::Masuk,
                'jumlah' => $jumlah,
                'stok_sebelum' => $stokSebelum,
                'stok_sesudah' => $stokSesudah,
                'referensi_tipe' => BatchInventaris::class,
                'referensi_id' => $batch->id,
                'keterangan' => $keterangan ?: "Restok ke {$lokasi->label()} (Batch {$batch->nomor_batch})",
            ]);

            if ($catatAktivitas) {
                $this->layananAktivitas->catat(
                    $pengguna,
                    'inventaris',
                    'restok_batch',
                    "Restok {$produkTerkunci->nama} (+{$jumlah}) ke {$lokasi->label()} [{$batch->nomor_batch}]",
                    $batch,
                    ['produk_id' => $produkTerkunci->id, 'lokasi' => $lokasi->value, 'jumlah' => $jumlah],
                );
            }

            return $batch;
        });
    }

    public function pindahLokasiStok(
        BatchInventaris $batchSumber,
        User $pengguna,
        int $jumlah,
        LokasiStok $lokasiTujuan,
        ?string $keterangan = null,
    ): BatchInventaris {
        if ($jumlah <= 0) {
            throw ValidationException::withMessages([
                'jumlah' => 'Jumlah pemindahan harus lebih dari 0.',
            ]);
        }

        return DB::transaction(function () use ($batchSumber, $pengguna, $jumlah, $lokasiTujuan, $keterangan) {
            /** @var BatchInventaris $sumberTerkunci */
            $sumberTerkunci = BatchInventaris::query()->lockForUpdate()->findOrFail($batchSumber->id);
            /** @var Produk $produk */
            $produk = Produk::query()->lockForUpdate()->findOrFail($sumberTerkunci->produk_id);

            if ($sumberTerkunci->status !== StatusBatch::Aktif || $sumberTerkunci->jumlah_sisa < $jumlah) {
                throw ValidationException::withMessages([
                    'jumlah' => "Stok batch {$sumberTerkunci->nomor_batch} tidak mencukupi (tersedia {$sumberTerkunci->jumlah_sisa}).",
                ]);
            }

            if ($sumberTerkunci->lokasi === $lokasiTujuan) {
                throw ValidationException::withMessages([
                    'lokasi_tujuan' => 'Lokasi tujuan harus berbeda dari lokasi asal.',
                ]);
            }

            $lokasiAsal = $sumberTerkunci->lokasi;
            $sisaBaruSumber = $sumberTerkunci->jumlah_sisa - $jumlah;

            $sumberTerkunci->update([
                'jumlah_sisa' => $sisaBaruSumber,
                'status' => $sisaBaruSumber === 0 ? StatusBatch::Habis : StatusBatch::Aktif,
            ]);

            $batchTujuan = BatchInventaris::query()
                ->where('produk_id', $produk->id)
                ->where('nomor_batch', $sumberTerkunci->nomor_batch)
                ->where('lokasi', $lokasiTujuan)
                ->where('status', StatusBatch::Aktif)
                ->lockForUpdate()
                ->first();

            if ($batchTujuan) {
                $batchTujuan->update([
                    'jumlah_sisa' => $batchTujuan->jumlah_sisa + $jumlah,
                ]);
            } else {
                $batchTujuan = BatchInventaris::query()->create([
                    'produk_id' => $produk->id,
                    'nomor_batch' => $sumberTerkunci->nomor_batch,
                    'tanggal_masuk' => now()->toDateString(),
                    'tanggal_kedaluwarsa' => $sumberTerkunci->tanggal_kedaluwarsa,
                    'jumlah_awal' => $jumlah,
                    'jumlah_sisa' => $jumlah,
                    'harga_beli' => $sumberTerkunci->harga_beli,
                    'lokasi' => $lokasiTujuan,
                    'status' => StatusBatch::Aktif,
                ]);
            }

            $jenisMutasi = $lokasiTujuan === LokasiStok::Display
                ? JenisMutasiStok::TransferKeDisplay
                : JenisMutasiStok::TransferKeGudang;

            $totalStok = $this->sinkronkanStokProduk($produk);

            MutasiStok::query()->create([
                'produk_id' => $produk->id,
                'batch_inventaris_id' => $batchTujuan->id,
                'pengguna_id' => $pengguna->id,
                'jenis' => $jenisMutasi,
                'jumlah' => $jumlah,
                'stok_sebelum' => $totalStok,
                'stok_sesudah' => $totalStok,
                'referensi_tipe' => BatchInventaris::class,
                'referensi_id' => $sumberTerkunci->id,
                'keterangan' => $keterangan ?: "Pindah {$jumlah} unit dari {$lokasiAsal->label()} ke {$lokasiTujuan->label()} (Batch {$sumberTerkunci->nomor_batch})",
            ]);

            $this->layananAktivitas->catat(
                $pengguna,
                'inventaris',
                'pindah_lokasi_stok',
                "Memindahkan {$produk->nama} ({$jumlah}) dari {$lokasiAsal->label()} ke {$lokasiTujuan->label()}",
                $batchTujuan,
            );

            return $batchTujuan;
        });
    }

    public function tandaiStatusBatch(
        BatchInventaris $batch,
        User $pengguna,
        StatusBatch $statusBaru,
        ?string $keterangan = null,
    ): BatchInventaris {
        if (! in_array($statusBaru, [StatusBatch::Rusak, StatusBatch::Kedaluwarsa], true)) {
            throw ValidationException::withMessages([
                'status' => 'Status penyesuaian batch harus Rusak atau Kedaluwarsa.',
            ]);
        }

        return DB::transaction(function () use ($batch, $pengguna, $statusBaru, $keterangan) {
            /** @var BatchInventaris $batchTerkunci */
            $batchTerkunci = BatchInventaris::query()->lockForUpdate()->findOrFail($batch->id);
            /** @var Produk $produk */
            $produk = Produk::query()->lockForUpdate()->findOrFail($batchTerkunci->produk_id);

            $jumlahDibuang = $batchTerkunci->jumlah_sisa;
            $stokSebelum = $produk->stok;

            $batchTerkunci->update([
                'jumlah_sisa' => 0,
                'status' => $statusBaru,
            ]);

            $stokSesudah = $this->sinkronkanStokProduk($produk);

            $jenisMutasi = $statusBaru === StatusBatch::Rusak
                ? JenisMutasiStok::Rusak
                : JenisMutasiStok::Kedaluwarsa;

            MutasiStok::query()->create([
                'produk_id' => $produk->id,
                'batch_inventaris_id' => $batchTerkunci->id,
                'pengguna_id' => $pengguna->id,
                'jenis' => $jenisMutasi,
                'jumlah' => -$jumlahDibuang,
                'stok_sebelum' => $stokSebelum,
                'stok_sesudah' => $stokSesudah,
                'referensi_tipe' => BatchInventaris::class,
                'referensi_id' => $batchTerkunci->id,
                'keterangan' => $keterangan ?: "Batch {$batchTerkunci->nomor_batch} ditandai {$statusBaru->label()}",
            ]);

            $this->layananAktivitas->catat(
                $pengguna,
                'inventaris',
                'ubah_status_batch',
                "Menandai batch {$batchTerkunci->nomor_batch} ({$produk->nama}) sebagai {$statusBaru->label()}",
                $batchTerkunci,
            );

            return $batchTerkunci;
        });
    }

    public function alokasikanFefoUntukPenjualan(
        DetailPenjualan $detail,
        Produk $produk,
        User $kasir,
        int $jumlahDiminta,
        string $kodeTransaksi,
    ): void {
        $this->pastikanBatchAwalTersinkron($produk);

        $stokDisplay = (int) BatchInventaris::query()
            ->where('produk_id', $produk->id)
            ->where('lokasi', LokasiStok::Display)
            ->where('status', StatusBatch::Aktif)
            ->sum('jumlah_sisa');

        if ($stokDisplay < $jumlahDiminta) {
            $stokGudang = (int) BatchInventaris::query()
                ->where('produk_id', $produk->id)
                ->where('lokasi', LokasiStok::Gudang)
                ->where('status', StatusBatch::Aktif)
                ->sum('jumlah_sisa');

            $infoGudang = $stokGudang > 0
                ? " Stok di gudang tersedia {$stokGudang}, pindahkan ke display terlebih dahulu."
                : '';

            throw ValidationException::withMessages([
                'items' => "Stok display {$produk->nama} hanya tersisa {$stokDisplay} {$produk->satuan?->singkatan}.{$infoGudang}",
            ]);
        }

        $batches = BatchInventaris::query()
            ->where('produk_id', $produk->id)
            ->where('lokasi', LokasiStok::Display)
            ->aktif()
            ->urutanFefo()
            ->lockForUpdate()
            ->get();

        $sisaDialokasikan = $jumlahDiminta;
        $stokBerjalan = $produk->stok;

        foreach ($batches as $batch) {
            if ($sisaDialokasikan <= 0) {
                break;
            }

            $ambil = min($batch->jumlah_sisa, $sisaDialokasikan);
            $sisaBatch = $batch->jumlah_sisa - $ambil;

            $batch->update([
                'jumlah_sisa' => $sisaBatch,
                'status' => $sisaBatch === 0 ? StatusBatch::Habis : StatusBatch::Aktif,
            ]);

            AlokasiBatchPenjualan::query()->create([
                'detail_penjualan_id' => $detail->id,
                'batch_inventaris_id' => $batch->id,
                'jumlah' => $ambil,
            ]);

            $stokSesudahLangkah = $stokBerjalan - $ambil;

            MutasiStok::query()->create([
                'produk_id' => $produk->id,
                'batch_inventaris_id' => $batch->id,
                'pengguna_id' => $kasir->id,
                'jenis' => JenisMutasiStok::Penjualan,
                'jumlah' => -$ambil,
                'stok_sebelum' => $stokBerjalan,
                'stok_sesudah' => $stokSesudahLangkah,
                'referensi_tipe' => Penjualan::class,
                'referensi_id' => $detail->penjualan_id,
                'keterangan' => "Penjualan {$kodeTransaksi} (Batch {$batch->nomor_batch})",
            ]);

            $stokBerjalan = $stokSesudahLangkah;
            $sisaDialokasikan -= $ambil;
        }

        $this->sinkronkanStokProduk($produk);
    }

    public function pulihkanAlokasiPenjualan(
        DetailPenjualan $detail,
        User $pengguna,
        string $kodeTransaksi,
        ?string $alasan = null,
    ): void {
        $produk = Produk::query()->lockForUpdate()->findOrFail($detail->produk_id);
        $daftarAlokasi = $detail->alokasiBatch()->with('batch')->get();

        if ($daftarAlokasi->isEmpty()) {
            $this->catatMutasi(
                $produk,
                $pengguna,
                JenisMutasiStok::Pembatalan,
                $detail->jumlah,
                $alasan ? "Pembatalan {$kodeTransaksi}: {$alasan}" : "Pembatalan {$kodeTransaksi}",
                Penjualan::class,
                $detail->penjualan_id,
                false,
            );

            return;
        }

        $stokBerjalan = $produk->stok;

        foreach ($daftarAlokasi as $alokasi) {
            /** @var BatchInventaris $batch */
            $batch = BatchInventaris::query()->lockForUpdate()->findOrFail($alokasi->batch_inventaris_id);
            $batch->update([
                'jumlah_sisa' => $batch->jumlah_sisa + $alokasi->jumlah,
                'status' => StatusBatch::Aktif,
            ]);

            $stokSesudahLangkah = $stokBerjalan + $alokasi->jumlah;

            MutasiStok::query()->create([
                'produk_id' => $produk->id,
                'batch_inventaris_id' => $batch->id,
                'pengguna_id' => $pengguna->id,
                'jenis' => JenisMutasiStok::Pembatalan,
                'jumlah' => $alokasi->jumlah,
                'stok_sebelum' => $stokBerjalan,
                'stok_sesudah' => $stokSesudahLangkah,
                'referensi_tipe' => Penjualan::class,
                'referensi_id' => $detail->penjualan_id,
                'keterangan' => $alasan ? "Pembatalan {$kodeTransaksi}: {$alasan}" : "Pembatalan {$kodeTransaksi}",
            ]);

            $stokBerjalan = $stokSesudahLangkah;
        }

        $this->sinkronkanStokProduk($produk);
    }

    public function catatMutasi(
        Produk $produk,
        User $pengguna,
        JenisMutasiStok $jenis,
        int $nilai,
        ?string $keterangan = null,
        ?string $referensiTipe = null,
        ?int $referensiId = null,
        bool $catatAktivitas = true,
    ): MutasiStok {
        return DB::transaction(function () use (
            $produk,
            $pengguna,
            $jenis,
            $nilai,
            $keterangan,
            $referensiTipe,
            $referensiId,
            $catatAktivitas,
        ) {
            /** @var Produk $produkTerkunci */
            $produkTerkunci = Produk::query()->lockForUpdate()->findOrFail($produk->id);
            $this->pastikanBatchAwalTersinkron($produkTerkunci);
            $stokSebelum = $produkTerkunci->stok;

            [$selisih, $stokSesudah] = match ($jenis) {
                JenisMutasiStok::Masuk, JenisMutasiStok::Pembatalan => [abs($nilai), $stokSebelum + abs($nilai)],
                JenisMutasiStok::Keluar, JenisMutasiStok::Penjualan => [-abs($nilai), $stokSebelum - abs($nilai)],
                JenisMutasiStok::Penyesuaian => [$nilai - $stokSebelum, $nilai],
                default => [0, $stokSebelum],
            };

            if ($stokSesudah < 0) {
                throw ValidationException::withMessages([
                    'jumlah' => "Stok {$produkTerkunci->nama} tidak mencukupi (tersedia {$stokSebelum}).",
                ]);
            }

            if ($jenis !== JenisMutasiStok::Penyesuaian && abs($nilai) <= 0) {
                throw ValidationException::withMessages([
                    'jumlah' => 'Jumlah mutasi stok harus lebih dari 0.',
                ]);
            }

            $batchTerkait = null;
            if ($selisih > 0) {
                $batchTerkait = BatchInventaris::query()->create([
                    'produk_id' => $produkTerkunci->id,
                    'nomor_batch' => $this->buatNomorBatch(),
                    'tanggal_masuk' => now()->toDateString(),
                    'tanggal_kedaluwarsa' => null,
                    'jumlah_awal' => $selisih,
                    'jumlah_sisa' => $selisih,
                    'harga_beli' => $produkTerkunci->harga_beli,
                    'lokasi' => LokasiStok::Display,
                    'status' => StatusBatch::Aktif,
                ]);
            } elseif ($selisih < 0) {
                $sisaKurang = abs($selisih);
                $batches = BatchInventaris::query()
                    ->where('produk_id', $produkTerkunci->id)
                    ->aktif()
                    ->orderByRaw("CASE WHEN lokasi = 'display' THEN 0 ELSE 1 END ASC")
                    ->urutanFefo()
                    ->lockForUpdate()
                    ->get();

                foreach ($batches as $batch) {
                    if ($sisaKurang <= 0) {
                        break;
                    }
                    $batchTerkait ??= $batch;
                    $potong = min($batch->jumlah_sisa, $sisaKurang);
                    $sisaBaru = $batch->jumlah_sisa - $potong;
                    $batch->update([
                        'jumlah_sisa' => $sisaBaru,
                        'status' => $sisaBaru === 0 ? StatusBatch::Habis : StatusBatch::Aktif,
                    ]);
                    $sisaKurang -= $potong;
                }
            }

            $this->sinkronkanStokProduk($produkTerkunci);

            $mutasi = MutasiStok::query()->create([
                'produk_id' => $produkTerkunci->id,
                'batch_inventaris_id' => $batchTerkait?->id,
                'pengguna_id' => $pengguna->id,
                'jenis' => $jenis,
                'jumlah' => $selisih,
                'stok_sebelum' => $stokSebelum,
                'stok_sesudah' => $stokSesudah,
                'referensi_tipe' => $referensiTipe,
                'referensi_id' => $referensiId,
                'keterangan' => $keterangan,
            ]);

            if ($catatAktivitas) {
                $this->layananAktivitas->catat(
                    $pengguna,
                    'inventaris',
                    'mutasi_stok',
                    "{$jenis->label()} {$produkTerkunci->nama}: {$stokSebelum} -> {$stokSesudah}",
                    $mutasi,
                    [
                        'produk_id' => $produkTerkunci->id,
                        'jenis' => $jenis->value,
                        'selisih' => $selisih,
                        'stok_sebelum' => $stokSebelum,
                        'stok_sesudah' => $stokSesudah,
                    ],
                );
            }

            return $mutasi;
        });
    }

    private function buatNomorBatch(): string
    {
        return 'BAT-'.now()->format('ymd').'-'.strtoupper(Str::random(4));
    }
}
