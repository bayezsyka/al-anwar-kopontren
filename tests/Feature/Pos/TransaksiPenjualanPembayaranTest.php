<?php

namespace Tests\Feature\Pos;

use App\Enums\JenisMutasiStok;
use App\Enums\JenisTransaksiKeuangan;
use App\Enums\StatusPembayaran;
use App\Enums\StatusPenjualan;
use App\Models\KategoriProduk;
use App\Models\MutasiStok;
use App\Models\Pembayaran;
use App\Models\Penjualan;
use App\Models\Produk;
use App\Models\SatuanProduk;
use App\Models\TransaksiKeuangan;
use App\Models\User;
use App\Services\LayananPembayaran;
use App\Services\LayananPenjualan;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class TransaksiPenjualanPembayaranTest extends TestCase
{
    use RefreshDatabase;

    private function buatProdukContoh(int $stok = 20, int $hargaBeli = 3000, int $hargaJual = 5000): Produk
    {
        $kategori = KategoriProduk::query()->firstOrCreate(
            ['nama' => 'Makanan & Minuman'],
            ['kode' => 'MNM', 'aktif' => true]
        );
        $satuan = SatuanProduk::query()->firstOrCreate(
            ['nama' => 'Pieces'],
            ['singkatan' => 'pcs']
        );

        return Produk::query()->create([
            'kategori_produk_id' => $kategori->id,
            'satuan_produk_id' => $satuan->id,
            'kode_sku' => 'SKU-'.Str::upper(Str::random(5)),
            'barcode' => '899'.random_int(1000000000, 9999999999),
            'nama' => 'Roti Santri',
            'harga_beli' => $hargaBeli,
            'harga_jual' => $hargaJual,
            'stok' => $stok,
            'stok_minimum' => 5,
            'aktif' => true,
        ]);
    }

    public function test_dashboard_dan_laporan_produk_menampilkan_rugi_penjualan(): void
    {
        $kasir = User::factory()->kasir()->create();
        $produk = $this->buatProdukContoh(hargaBeli: 5000, hargaJual: 3000);

        $this->actingAs($kasir)->post(route('kasir.store'), [
            'kunci_idempotensi' => (string) Str::uuid(),
            'items' => [['produk_id' => $produk->id, 'jumlah' => 2]],
            'metode_pembayaran' => 'tunai',
            'nominal_dibayar' => 6000,
        ])->assertRedirect(route('kasir.index'));

        $this->actingAs(User::factory()->admin()->create());

        $this->get(route('dashboard'))->assertInertia(fn ($page) => $page
            ->component('Dashboard')
            ->where('ringkasan.omzet_hari_ini', 6000)
            ->where('ringkasan.laba_kotor_hari_ini', -4000));

        $this->get(route('laporan.index'))->assertInertia(fn ($page) => $page
            ->component('Laporan/Index')
            ->where('ringkasan.laba_kotor', -4000)
            ->where('produkTerlaris.0.total_laba', -4000)
            ->missing('produkTerlaris.0.total_hpp'));
    }

    public function test_kasir_dapat_memproses_penjualan_tunai_dan_mencatat_stok_keuangan_serta_snapshot_harga(): void
    {
        $kasir = User::factory()->kasir()->create();
        $produk = $this->buatProdukContoh(stok: 15, hargaBeli: 3000, hargaJual: 5000);
        $kunci = (string) Str::uuid();

        $response = $this->actingAs($kasir)->post(route('kasir.store'), [
            'kunci_idempotensi' => $kunci,
            'items' => [
                ['produk_id' => $produk->id, 'jumlah' => 3],
            ],
            'diskon' => 1000,
            'referensi_pelanggan_eksternal' => 'SANTRI-2026-001',
            'nama_pelanggan' => 'Ahmad Fulan',
            'metode_pembayaran' => 'tunai',
            'nominal_dibayar' => 20000,
        ]);

        $response->assertRedirect(route('kasir.index'));

        $penjualan = Penjualan::query()->with(['detailPenjualan', 'pembayaran'])->firstOrFail();
        $this->assertSame(15000, $penjualan->subtotal);
        $this->assertSame(1000, $penjualan->diskon);
        $this->assertSame(14000, $penjualan->total_akhir);
        $this->assertSame(9000, $penjualan->total_hpp);
        $this->assertSame(StatusPenjualan::Selesai, $penjualan->status);
        $this->assertSame('SANTRI-2026-001', $penjualan->referensi_pelanggan_eksternal);

        $this->assertSame(StatusPembayaran::Lunas, $penjualan->pembayaran->status);
        $this->assertSame(20000, $penjualan->pembayaran->nominal_dibayar);
        $this->assertSame(6000, $penjualan->pembayaran->kembalian);

        $this->assertSame(12, $produk->fresh()->stok);
        $this->assertDatabaseHas(MutasiStok::class, [
            'produk_id' => $produk->id,
            'jenis' => JenisMutasiStok::Penjualan->value,
            'jumlah' => -3,
            'stok_sebelum' => 15,
            'stok_sesudah' => 12,
        ]);

        $this->assertDatabaseHas(TransaksiKeuangan::class, [
            'penjualan_id' => $penjualan->id,
            'jenis' => JenisTransaksiKeuangan::Pemasukan->value,
            'nominal' => 14000,
        ]);

        // Perubahan harga produk setelah transaksi tidak boleh mengubah riwayat detail penjualan
        $produk->update(['harga_beli' => 4500, 'harga_jual' => 8000]);
        $detail = $penjualan->detailPenjualan->first();
        $this->assertSame(3000, $detail->harga_beli_satuan);
        $this->assertSame(5000, $detail->harga_jual_satuan);
        $this->assertSame(15000, $detail->subtotal);

        // Struk 58mm & 80mm dapat diakses oleh kasir
        $this->actingAs($kasir)->get(route('struk.show', ['penjualan' => $penjualan->id, 'ukuran' => '58mm']))->assertOk();
        $this->actingAs($kasir)->get(route('struk.show', ['penjualan' => $penjualan->id, 'ukuran' => '80mm']))->assertOk();
    }

    public function test_kunci_idempotensi_mencegah_transaksi_ganda(): void
    {
        $kasir = User::factory()->kasir()->create();
        $produk = $this->buatProdukContoh(stok: 10, hargaBeli: 2000, hargaJual: 4000);
        $kunci = (string) Str::uuid();

        $payload = [
            'kunci_idempotensi' => $kunci,
            'items' => [['produk_id' => $produk->id, 'jumlah' => 2]],
            'diskon' => 0,
            'metode_pembayaran' => 'tunai',
            'nominal_dibayar' => 10000,
        ];

        $this->actingAs($kasir)->post(route('kasir.store'), $payload)->assertRedirect(route('kasir.index'));
        $this->actingAs($kasir)->post(route('kasir.store'), $payload)->assertRedirect(route('kasir.index'));

        $this->assertSame(1, Penjualan::query()->count());
        $this->assertSame(8, $produk->fresh()->stok);
    }

    public function test_pembayaran_nontunai_dapat_menunggu_konfirmasi_lalu_dikonfirmasi_atau_dibatalkan(): void
    {
        $kasir = User::factory()->kasir()->create();
        $produk = $this->buatProdukContoh(stok: 10, hargaBeli: 4000, hargaJual: 7000);

        // 1. Transaksi QRIS menunggu konfirmasi manual
        $this->actingAs($kasir)->post(route('kasir.store'), [
            'kunci_idempotensi' => (string) Str::uuid(),
            'items' => [['produk_id' => $produk->id, 'jumlah' => 2]],
            'metode_pembayaran' => 'qris',
            'konfirmasi_sekarang' => false,
        ])->assertRedirect();

        $pembayaran = Pembayaran::query()->firstOrFail();
        $this->assertSame(StatusPembayaran::MenungguKonfirmasi, $pembayaran->status);
        $this->assertSame(StatusPenjualan::MenungguPembayaran, $pembayaran->penjualan->status);
        $this->assertSame(8, $produk->fresh()->stok);
        $this->assertDatabaseCount(TransaksiKeuangan::class, 0);

        // Konfirmasi manual menjadi lunas
        $this->actingAs($kasir)->patch(route('pembayaran.konfirmasi', $pembayaran->id), [
            'nomor_referensi' => 'QRIS-REF-998',
        ])->assertRedirect();

        $pembayaran->refresh();
        $this->assertSame(StatusPembayaran::Lunas, $pembayaran->status);
        $this->assertSame(StatusPenjualan::Selesai, $pembayaran->penjualan->status);
        $this->assertDatabaseHas(TransaksiKeuangan::class, [
            'penjualan_id' => $pembayaran->penjualan_id,
            'nominal' => 14000,
        ]);

        // 2. Transaksi Transfer yang dibatalkan mengembalikan stok
        $this->actingAs($kasir)->post(route('kasir.store'), [
            'kunci_idempotensi' => (string) Str::uuid(),
            'items' => [['produk_id' => $produk->id, 'jumlah' => 3]],
            'metode_pembayaran' => 'transfer',
            'konfirmasi_sekarang' => false,
        ])->assertRedirect();

        $this->assertSame(5, $produk->fresh()->stok);
        $pembayaranKedua = Pembayaran::query()->latest('id')->firstOrFail();

        $this->actingAs($kasir)->patch(route('pembayaran.batalkan', $pembayaranKedua->id), [
            'alasan' => 'Tidak ada dana masuk',
        ])->assertRedirect();

        $this->assertSame(StatusPembayaran::Dibatalkan, $pembayaranKedua->fresh()->status);
        $this->assertSame(StatusPenjualan::Dibatalkan, $pembayaranKedua->penjualan->fresh()->status);
        $this->assertSame(8, $produk->fresh()->stok);
    }

    public function test_layanan_penjualan_dan_pembayaran_terpisah_dan_menolak_pembayaran_ganda(): void
    {
        $kasir = User::factory()->kasir()->create();
        $produk = $this->buatProdukContoh(stok: 5, hargaBeli: 1000, hargaJual: 2000);

        $layananPenjualan = app(LayananPenjualan::class);
        $layananPembayaran = app(LayananPembayaran::class);

        $penjualan = $layananPenjualan->buatPenjualan($kasir, [
            'items' => [['produk_id' => $produk->id, 'jumlah' => 1]],
        ]);

        $this->assertSame(StatusPenjualan::MenungguPembayaran, $penjualan->status);

        $layananPembayaran->prosesPembayaran($penjualan, $kasir, [
            'metode' => 'tunai',
            'nominal_dibayar' => 2000,
        ]);

        $this->expectException(ValidationException::class);

        $layananPembayaran->prosesPembayaran($penjualan->fresh(), $kasir, [
            'metode' => 'tunai',
            'nominal_dibayar' => 2000,
        ]);
    }
}
