<?php

namespace Database\Seeders;

use App\Enums\JenisTransaksiKeuangan;
use App\Enums\LokasiStok;
use App\Enums\PeranPengguna;
use App\Models\KategoriKeuangan;
use App\Models\KategoriProduk;
use App\Models\PengaturanKoperasi;
use App\Models\Produk;
use App\Models\SatuanProduk;
use App\Models\User;
use App\Services\LayananInventaris;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        PengaturanKoperasi::ambilAktif();

        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@kopontren.alanwarpakijangan.com'],
            [
                'name' => 'Administrator Kopontren',
                'nama_pengguna' => 'admin',
                'peran' => PeranPengguna::Admin,
                'aktif' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ]
        );

        User::query()->updateOrCreate(
            ['email' => 'kasir@kopontren.alanwarpakijangan.com'],
            [
                'name' => 'Kasir Kopontren',
                'nama_pengguna' => 'kasir',
                'peran' => PeranPengguna::Kasir,
                'aktif' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ]
        );

        $satuan = collect([
            ['nama' => 'Pieces', 'singkatan' => 'pcs'],
            ['nama' => 'Botol', 'singkatan' => 'btl'],
            ['nama' => 'Pack', 'singkatan' => 'pack'],
            ['nama' => 'Dus', 'singkatan' => 'dus'],
            ['nama' => 'Eksemplar', 'singkatan' => 'eks'],
        ])->mapWithKeys(function (array $item) {
            $model = SatuanProduk::query()->firstOrCreate(
                ['nama' => $item['nama']],
                ['singkatan' => $item['singkatan']]
            );

            return [$item['singkatan'] => $model];
        });

        $kategori = collect([
            ['nama' => 'Makanan & Minuman', 'kode' => 'MNM'],
            ['nama' => 'Alat Tulis & Kitab', 'kode' => 'ATK'],
            ['nama' => 'Perlengkapan Ibadah', 'kode' => 'IBD'],
            ['nama' => 'Kebutuhan Santri', 'kode' => 'SNT'],
        ])->mapWithKeys(function (array $item) {
            $model = KategoriProduk::query()->firstOrCreate(
                ['nama' => $item['nama']],
                ['kode' => $item['kode'], 'aktif' => true]
            );

            return [$item['kode'] => $model];
        });

        $daftarProduk = [
            [
                'kategori' => 'MNM',
                'satuan' => 'btl',
                'kode_sku' => 'KPT-MNM-001',
                'barcode' => '8991001000011',
                'nama' => 'Air Mineral Santri 600 ml',
                'harga_beli' => 2200,
                'harga_jual' => 3000,
                'stok_awal' => 48,
                'stok_minimum' => 12,
            ],
            [
                'kategori' => 'MNM',
                'satuan' => 'pcs',
                'kode_sku' => 'KPT-MNM-002',
                'barcode' => '8991001000028',
                'nama' => 'Roti Manis Cokelat',
                'harga_beli' => 3500,
                'harga_jual' => 5000,
                'stok_awal' => 24,
                'stok_minimum' => 8,
            ],
            [
                'kategori' => 'MNM',
                'satuan' => 'pcs',
                'kode_sku' => 'KPT-MNM-003',
                'barcode' => '8991001000035',
                'nama' => 'Susu UHT Full Cream 250 ml',
                'harga_beli' => 5000,
                'harga_jual' => 6500,
                'stok_awal' => 30,
                'stok_minimum' => 10,
            ],
            [
                'kategori' => 'MNM',
                'satuan' => 'pcs',
                'kode_sku' => 'KPT-MNM-004',
                'barcode' => '8991001000042',
                'nama' => 'Mi Instan Goreng',
                'harga_beli' => 2700,
                'harga_jual' => 3500,
                'stok_awal' => 60,
                'stok_minimum' => 15,
            ],
            [
                'kategori' => 'ATK',
                'satuan' => 'pcs',
                'kode_sku' => 'KPT-ATK-001',
                'barcode' => '8992001000018',
                'nama' => 'Buku Tulis Kwarto 58 Lembar',
                'harga_beli' => 3200,
                'harga_jual' => 4500,
                'stok_awal' => 40,
                'stok_minimum' => 10,
            ],
            [
                'kategori' => 'ATK',
                'satuan' => 'pcs',
                'kode_sku' => 'KPT-ATK-002',
                'barcode' => '8992001000025',
                'nama' => 'Pulpen Hitam Standard',
                'harga_beli' => 1800,
                'harga_jual' => 2500,
                'stok_awal' => 50,
                'stok_minimum' => 12,
            ],
            [
                'kategori' => 'ATK',
                'satuan' => 'eks',
                'kode_sku' => 'KPT-ATK-003',
                'barcode' => '8992001000032',
                'nama' => 'Kitab Fathul Qorib Makna Pegon',
                'harga_beli' => 14000,
                'harga_jual' => 18000,
                'stok_awal' => 18,
                'stok_minimum' => 5,
            ],
            [
                'kategori' => 'ATK',
                'satuan' => 'eks',
                'kode_sku' => 'KPT-ATK-004',
                'barcode' => '8992001000049',
                'nama' => 'Kitab Ta\'limul Muta\'allim',
                'harga_beli' => 9500,
                'harga_jual' => 13000,
                'stok_awal' => 15,
                'stok_minimum' => 5,
            ],
            [
                'kategori' => 'IBD',
                'satuan' => 'pcs',
                'kode_sku' => 'KPT-IBD-001',
                'barcode' => '8993001000015',
                'nama' => 'Peci Hitam Nasional Polos',
                'harga_beli' => 28000,
                'harga_jual' => 38000,
                'stok_awal' => 12,
                'stok_minimum' => 4,
            ],
            [
                'kategori' => 'IBD',
                'satuan' => 'pcs',
                'kode_sku' => 'KPT-IBD-002',
                'barcode' => '8993001000022',
                'nama' => 'Sarung Tenun Santri',
                'harga_beli' => 55000,
                'harga_jual' => 75000,
                'stok_awal' => 10,
                'stok_minimum' => 3,
            ],
            [
                'kategori' => 'SNT',
                'satuan' => 'pcs',
                'kode_sku' => 'KPT-SNT-001',
                'barcode' => '8994001000012',
                'nama' => 'Sabun Mandi Batang 85g',
                'harga_beli' => 3000,
                'harga_jual' => 4500,
                'stok_awal' => 25,
                'stok_minimum' => 8,
            ],
            [
                'kategori' => 'SNT',
                'satuan' => 'pack',
                'kode_sku' => 'KPT-SNT-002',
                'barcode' => '8994001000029',
                'nama' => 'Deterjen Bubuk 770g',
                'harga_beli' => 13500,
                'harga_jual' => 17500,
                'stok_awal' => 4,
                'stok_minimum' => 5,
            ],
        ];

        $kategoriKeuangan = [
            ['nama' => 'Pemasukan Lainnya', 'jenis' => JenisTransaksiKeuangan::Pemasukan->value],
            ['nama' => 'Modal Tambahan', 'jenis' => JenisTransaksiKeuangan::Pemasukan->value],
            ['nama' => 'Bagi Hasil', 'jenis' => JenisTransaksiKeuangan::Pemasukan->value],
            ['nama' => 'Operasional', 'jenis' => JenisTransaksiKeuangan::Pengeluaran->value],
            ['nama' => 'Kulakan / Belanja Stok', 'jenis' => JenisTransaksiKeuangan::Pengeluaran->value],
            ['nama' => 'Listrik & Air', 'jenis' => JenisTransaksiKeuangan::Pengeluaran->value],
            ['nama' => 'Honor Petugas', 'jenis' => JenisTransaksiKeuangan::Pengeluaran->value],
            ['nama' => 'Pengeluaran Lainnya', 'jenis' => JenisTransaksiKeuangan::Pengeluaran->value],
        ];

        foreach ($kategoriKeuangan as $katKeu) {
            KategoriKeuangan::query()->firstOrCreate(
                ['nama' => $katKeu['nama'], 'jenis' => $katKeu['jenis']],
                ['aktif' => true]
            );
        }

        $layananInventaris = app(LayananInventaris::class);

        foreach ($daftarProduk as $idx => $item) {
            $produk = Produk::query()->firstOrCreate(
                ['kode_sku' => $item['kode_sku']],
                [
                    'kategori_produk_id' => $kategori[$item['kategori']]->id,
                    'satuan_produk_id' => $satuan[$item['satuan']]->id,
                    'barcode' => $item['barcode'],
                    'nama' => $item['nama'],
                    'harga_beli' => $item['harga_beli'],
                    'harga_jual' => $item['harga_jual'],
                    'stok' => 0,
                    'stok_minimum' => $item['stok_minimum'],
                    'aktif' => true,
                ]
            );

            if (! $produk->batchInventaris()->exists() && $item['stok_awal'] > 0) {
                $displayQty = (int) ceil($item['stok_awal'] * 0.65);
                $gudangQty = max(0, $item['stok_awal'] - $displayQty);
                $tglKedaluwarsa = $item['kategori'] === 'MNM'
                    ? now()->addDays(12 + ($idx * 15))->toDateString()
                    : null;

                $layananInventaris->restokBatch(
                    $produk,
                    $admin,
                    $displayQty,
                    LokasiStok::Display,
                    $tglKedaluwarsa,
                    $item['harga_beli'],
                    null,
                    'Stok awal rak display Kopontren',
                    false,
                );

                if ($gudangQty > 0) {
                    $layananInventaris->restokBatch(
                        $produk,
                        $admin,
                        $gudangQty,
                        LokasiStok::Gudang,
                        $tglKedaluwarsa ? now()->addDays(45 + ($idx * 15))->toDateString() : null,
                        $item['harga_beli'],
                        null,
                        'Stok awal cadangan gudang',
                        false,
                    );
                }
            }
        }
    }
}
