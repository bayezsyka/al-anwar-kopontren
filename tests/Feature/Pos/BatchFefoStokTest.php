<?php

namespace Tests\Feature\Pos;

use App\Enums\LokasiStok;
use App\Enums\StatusBatch;
use App\Models\AlokasiBatchPenjualan;
use App\Models\BatchInventaris;
use App\Models\KategoriProduk;
use App\Models\Penjualan;
use App\Models\Produk;
use App\Models\SatuanProduk;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class BatchFefoStokTest extends TestCase
{
    use RefreshDatabase;

    private function buatProdukKosong(): Produk
    {
        $kategori = KategoriProduk::query()->firstOrCreate(
            ['nama' => 'Minuman'],
            ['kode' => 'MNM', 'aktif' => true]
        );
        $satuan = SatuanProduk::query()->firstOrCreate(
            ['nama' => 'Botol'],
            ['singkatan' => 'btl']
        );

        return Produk::query()->create([
            'kategori_produk_id' => $kategori->id,
            'satuan_produk_id' => $satuan->id,
            'kode_sku' => 'MNM-'.Str::upper(Str::random(4)),
            'barcode' => '899'.random_int(1000000000, 9999999999),
            'nama' => 'Susu Santri',
            'harga_beli' => 4000,
            'harga_jual' => 6000,
            'stok' => 0,
            'stok_minimum' => 5,
            'aktif' => true,
        ]);
    }

    public function test_checkout_mengalokasikan_batch_display_berdasarkan_fefo_dan_memisahkan_stok_gudang(): void
    {
        $admin = User::factory()->admin()->create();
        $kasir = User::factory()->kasir()->create();
        $produk = $this->buatProdukKosong();

        // Batch 1 di display (kedaluwarsa lebih lama: +30 hari)
        $this->actingAs($admin)->post(route('inventaris.restok'), [
            'produk_id' => $produk->id,
            'jumlah' => 5,
            'lokasi' => LokasiStok::Display->value,
            'tanggal_kedaluwarsa' => now()->addDays(30)->toDateString(),
            'nomor_batch' => 'BAT-LAMA',
        ])->assertRedirect();

        // Batch 2 di display (kedaluwarsa lebih cepat: +5 hari -> harus diambil dulu oleh FEFO)
        $this->actingAs($admin)->post(route('inventaris.restok'), [
            'produk_id' => $produk->id,
            'jumlah' => 4,
            'lokasi' => LokasiStok::Display->value,
            'tanggal_kedaluwarsa' => now()->addDays(5)->toDateString(),
            'nomor_batch' => 'BAT-CEPAT',
        ])->assertRedirect();

        // Batch 3 di gudang (+2 hari, tapi di gudang sehingga tidak dijual langsung sebelum dipindah)
        $this->actingAs($admin)->post(route('inventaris.restok'), [
            'produk_id' => $produk->id,
            'jumlah' => 10,
            'lokasi' => LokasiStok::Gudang->value,
            'tanggal_kedaluwarsa' => now()->addDays(2)->toDateString(),
            'nomor_batch' => 'BAT-GUDANG',
        ])->assertRedirect();

        $this->assertSame(19, $produk->fresh()->stok);

        // Jika meminta 12 padahal display hanya 9, transaksi ditolak walau total stok 19
        $this->actingAs($kasir)->post(route('kasir.store'), [
            'kunci_idempotensi' => (string) Str::uuid(),
            'items' => [['produk_id' => $produk->id, 'jumlah' => 12]],
            'metode_pembayaran' => 'tunai',
            'nominal_dibayar' => 100000,
        ])->assertSessionHasErrors('items');

        // Beli 6 -> FEFO mengambil 4 dari BAT-CEPAT (habis) dan 2 dari BAT-LAMA (sisa 3)
        $this->actingAs($kasir)->post(route('kasir.store'), [
            'kunci_idempotensi' => (string) Str::uuid(),
            'items' => [['produk_id' => $produk->id, 'jumlah' => 6]],
            'metode_pembayaran' => 'tunai',
            'nominal_dibayar' => 50000,
        ])->assertRedirect(route('kasir.index'));

        $batchCepat = BatchInventaris::query()->where('nomor_batch', 'BAT-CEPAT')->firstOrFail();
        $batchLama = BatchInventaris::query()->where('nomor_batch', 'BAT-LAMA')->firstOrFail();
        $batchGudang = BatchInventaris::query()->where('nomor_batch', 'BAT-GUDANG')->firstOrFail();

        $this->assertSame(0, $batchCepat->jumlah_sisa);
        $this->assertSame(StatusBatch::Habis, $batchCepat->status);
        $this->assertSame(3, $batchLama->jumlah_sisa);
        $this->assertSame(10, $batchGudang->jumlah_sisa);
        $this->assertSame(13, $produk->fresh()->stok);

        $penjualan = Penjualan::query()->with('detailPenjualan')->firstOrFail();
        $this->assertSame(2, AlokasiBatchPenjualan::query()->where('detail_penjualan_id', $penjualan->detailPenjualan->first()->id)->count());

        // Pindah 5 unit dari Gudang ke Display
        $this->actingAs($admin)->post(route('inventaris.transfer'), [
            'batch_id' => $batchGudang->id,
            'jumlah' => 5,
            'lokasi_tujuan' => LokasiStok::Display->value,
        ])->assertRedirect();

        $this->assertSame(5, $batchGudang->fresh()->jumlah_sisa);
        $this->assertDatabaseHas(BatchInventaris::class, [
            'produk_id' => $produk->id,
            'nomor_batch' => 'BAT-GUDANG',
            'lokasi' => LokasiStok::Display->value,
            'jumlah_sisa' => 5,
        ]);

        // Tandai sisa batch gudang sebagai rusak
        $this->actingAs($admin)->post(route('inventaris.status-batch'), [
            'batch_id' => $batchGudang->id,
            'status' => StatusBatch::Rusak->value,
            'keterangan' => 'Kemasan bocor',
        ])->assertRedirect();

        $this->assertSame(0, $batchGudang->fresh()->jumlah_sisa);
        $this->assertSame(StatusBatch::Rusak, $batchGudang->fresh()->status);
        $this->assertSame(8, $produk->fresh()->stok);
    }
}
