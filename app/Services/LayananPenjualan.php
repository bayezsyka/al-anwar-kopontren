<?php

namespace App\Services;

use App\Enums\LokasiStok;
use App\Enums\StatusBatch;
use App\Enums\StatusPenjualan;
use App\Models\BatchInventaris;
use App\Models\DetailPenjualan;
use App\Models\Penjualan;
use App\Models\Produk;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LayananPenjualan
{
    public function __construct(
        private readonly LayananInventaris $layananInventaris,
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    /**
     * Membuat transaksi penjualan dan mengurangi stok secara atomik.
     * Logika pembayaran dipisahkan ke LayananPembayaran.
     */
    public function buatPenjualan(User $kasir, array $data): Penjualan
    {
        $kunciIdempotensi = $data['kunci_idempotensi'] ?? null;

        if ($kunciIdempotensi) {
            $penjualanSebelumnya = Penjualan::query()
                ->with(['detailPenjualan', 'pembayaran', 'kasir'])
                ->where('kunci_idempotensi', $kunciIdempotensi)
                ->first();

            if ($penjualanSebelumnya) {
                return $penjualanSebelumnya;
            }
        }

        return DB::transaction(function () use ($kasir, $data, $kunciIdempotensi) {
            if ($kunciIdempotensi) {
                $penjualanTerkunci = Penjualan::query()
                    ->with(['detailPenjualan', 'pembayaran', 'kasir'])
                    ->where('kunci_idempotensi', $kunciIdempotensi)
                    ->lockForUpdate()
                    ->first();

                if ($penjualanTerkunci) {
                    return $penjualanTerkunci;
                }
            }

            $itemDigabung = [];
            foreach ($data['items'] as $item) {
                $produkId = (int) $item['produk_id'];
                $jumlah = (int) $item['jumlah'];
                $itemDigabung[$produkId] = ($itemDigabung[$produkId] ?? 0) + $jumlah;
            }

            if (empty($itemDigabung)) {
                throw ValidationException::withMessages([
                    'items' => 'Keranjang belanja tidak boleh kosong.',
                ]);
            }

            ksort($itemDigabung);
            $daftarProduk = Produk::query()
                ->with('satuan')
                ->whereIn('id', array_keys($itemDigabung))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $subtotal = 0;
            $totalHpp = 0;
            $barisDetail = [];

            foreach ($itemDigabung as $produkId => $jumlah) {
                /** @var Produk|null $produk */
                $produk = $daftarProduk->get($produkId);

                if (! $produk || ! $produk->aktif) {
                    throw ValidationException::withMessages([
                        'items' => 'Salah satu produk tidak ditemukan atau sudah dinonaktifkan.',
                    ]);
                }

                $this->layananInventaris->pastikanBatchAwalTersinkron($produk);
                $stokDisplay = (int) BatchInventaris::query()
                    ->where('produk_id', $produk->id)
                    ->where('lokasi', LokasiStok::Display)
                    ->where('status', StatusBatch::Aktif)
                    ->sum('jumlah_sisa');

                if ($stokDisplay < $jumlah) {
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

                $subtotalBaris = $produk->harga_jual * $jumlah;
                $subtotalHppBaris = $produk->harga_beli * $jumlah;

                $subtotal += $subtotalBaris;
                $totalHpp += $subtotalHppBaris;

                $barisDetail[] = [
                    'produk' => $produk,
                    'jumlah' => $jumlah,
                    'subtotal' => $subtotalBaris,
                    'subtotal_hpp' => $subtotalHppBaris,
                ];
            }

            $diskon = (int) ($data['diskon'] ?? 0);
            if ($diskon > $subtotal) {
                throw ValidationException::withMessages([
                    'diskon' => 'Diskon tidak boleh melebihi subtotal belanja.',
                ]);
            }

            $totalAkhir = $subtotal - $diskon;

            $penjualan = Penjualan::query()->create([
                'kode_transaksi' => $this->buatKodeUnik(),
                'kunci_idempotensi' => $kunciIdempotensi ?: (string) Str::uuid(),
                'kasir_id' => $kasir->id,
                'referensi_pelanggan_eksternal' => $data['referensi_pelanggan_eksternal'] ?? null,
                'tipe_pelanggan_eksternal' => $data['tipe_pelanggan_eksternal'] ?? null,
                'nama_pelanggan' => $data['nama_pelanggan'] ?? null,
                'sumber_transaksi' => $data['sumber_transaksi'] ?? 'kasir_web',
                'subtotal' => $subtotal,
                'diskon' => $diskon,
                'total_akhir' => $totalAkhir,
                'total_hpp' => $totalHpp,
                'status' => StatusPenjualan::MenungguPembayaran,
                'catatan' => $data['catatan'] ?? null,
                'waktu_transaksi' => now(),
            ]);

            foreach ($barisDetail as $baris) {
                /** @var Produk $produk */
                $produk = $baris['produk'];

                $detail = DetailPenjualan::query()->create([
                    'penjualan_id' => $penjualan->id,
                    'produk_id' => $produk->id,
                    'nama_produk' => $produk->nama,
                    'barcode_produk' => $produk->barcode,
                    'satuan_produk' => $produk->satuan?->singkatan ?? 'pcs',
                    'harga_beli_satuan' => $produk->harga_beli,
                    'harga_jual_satuan' => $produk->harga_jual,
                    'jumlah' => $baris['jumlah'],
                    'subtotal' => $baris['subtotal'],
                    'subtotal_hpp' => $baris['subtotal_hpp'],
                ]);

                $this->layananInventaris->alokasikanFefoUntukPenjualan(
                    $detail,
                    $produk,
                    $kasir,
                    $baris['jumlah'],
                    $penjualan->kode_transaksi,
                );
            }

            $this->layananAktivitas->catat(
                $kasir,
                'penjualan',
                'buat_penjualan',
                "Membuat transaksi penjualan {$penjualan->kode_transaksi} senilai Rp ".number_format($penjualan->total_akhir, 0, ',', '.'),
                $penjualan,
                [
                    'kode_transaksi' => $penjualan->kode_transaksi,
                    'total_akhir' => $penjualan->total_akhir,
                    'jumlah_item' => count($barisDetail),
                ],
            );

            return $penjualan->load(['detailPenjualan', 'kasir']);
        });
    }

    public function batalkanPenjualan(Penjualan $penjualan, User $pengguna, ?string $alasan = null): Penjualan
    {
        return DB::transaction(function () use ($penjualan, $pengguna, $alasan) {
            /** @var Penjualan $penjualanTerkunci */
            $penjualanTerkunci = Penjualan::query()
                ->with('detailPenjualan.produk')
                ->lockForUpdate()
                ->findOrFail($penjualan->id);

            if ($penjualanTerkunci->status === StatusPenjualan::Dibatalkan) {
                return $penjualanTerkunci;
            }

            if ($penjualanTerkunci->status === StatusPenjualan::Selesai) {
                throw ValidationException::withMessages([
                    'penjualan' => 'Penjualan yang sudah selesai tidak dapat dibatalkan.',
                ]);
            }

            foreach ($penjualanTerkunci->detailPenjualan as $detail) {
                if ($detail->produk) {
                    $this->layananInventaris->pulihkanAlokasiPenjualan(
                        $detail,
                        $pengguna,
                        $penjualanTerkunci->kode_transaksi,
                        $alasan,
                    );
                }
            }

            $penjualanTerkunci->update([
                'status' => StatusPenjualan::Dibatalkan,
                'catatan' => $alasan ?: $penjualanTerkunci->catatan,
            ]);

            $this->layananAktivitas->catat(
                $pengguna,
                'penjualan',
                'batal_penjualan',
                "Membatalkan penjualan {$penjualanTerkunci->kode_transaksi}",
                $penjualanTerkunci,
                ['alasan' => $alasan],
            );

            return $penjualanTerkunci;
        });
    }

    private function buatKodeUnik(): string
    {
        do {
            $kode = 'KPT-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));
        } while (Penjualan::query()->where('kode_transaksi', $kode)->exists());

        return $kode;
    }
}
