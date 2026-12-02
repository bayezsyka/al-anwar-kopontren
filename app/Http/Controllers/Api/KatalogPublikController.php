<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KategoriProduk;
use App\Models\PengaturanKoperasi;
use App\Models\Produk;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class KatalogPublikController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $cari = trim((string) $request->query('cari', ''));
        $kategoriId = $request->query('kategori_id');
        $urut = (string) $request->query('urut', 'nama');
        $hanyaTersedia = $request->boolean('hanya_tersedia', false);

        $query = Produk::query()
            ->with(['kategori:id,nama,kode', 'satuan:id,nama,singkatan'])
            ->aktif()
            ->when($cari !== '', function ($q) use ($cari) {
                $q->where(function ($sub) use ($cari) {
                    $sub->where('nama', 'like', "%{$cari}%")
                        ->orWhere('kode_sku', 'like', "%{$cari}%");
                });
            })
            ->when($kategoriId, fn ($q) => $q->where('kategori_produk_id', (int) $kategoriId))
            ->when($hanyaTersedia, fn ($q) => $q->where('stok', '>', 0));

        match ($urut) {
            'termurah' => $query->orderBy('harga_jual')->orderBy('nama'),
            'termahal' => $query->orderByDesc('harga_jual')->orderBy('nama'),
            'terbaru' => $query->orderByDesc('created_at'),
            default => $query->orderBy('nama'),
        };

        $daftarProduk = $query->get([
            'id',
            'kategori_produk_id',
            'satuan_produk_id',
            'kode_sku',
            'nama',
            'foto',
            'harga_jual',
            'stok',
            'stok_minimum',
            'updated_at',
        ])->map(fn (Produk $produk) => $this->formatProdukPublik($produk));

        $daftarKategori = KategoriProduk::query()
            ->where('aktif', true)
            ->withCount(['produk as jumlah_produk' => fn ($q) => $q->aktif()])
            ->orderBy('nama')
            ->get(['id', 'nama', 'kode']);

        $pengaturan = PengaturanKoperasi::query()->orderBy('id')->first();

        return response()->json([
            'koperasi' => $pengaturan ? [
                'nama_koperasi' => $pengaturan->nama_koperasi,
                'subjudul' => $pengaturan->subjudul,
                'alamat' => $pengaturan->alamat,
                'telepon' => $pengaturan->telepon,
            ] : [
                'nama_koperasi' => 'Kopontren Al-Anwar',
                'subjudul' => 'Koperasi Pondok Pesantren Al-Anwar Pakijangan',
                'alamat' => 'Jl. Raya Pakijangan No. 08, Bulakamba, Brebes, Jawa Tengah',
                'telepon' => '(0283) 870290',
            ],
            'daftar_kategori' => $daftarKategori,
            'daftar_produk' => $daftarProduk,
            'total_produk' => $daftarProduk->count(),
            'diperbarui_pada' => now()->toIso8601String(),
        ]);
    }

    public function show(Produk $produk): JsonResponse
    {
        if (! $produk->aktif) {
            return response()->json([
                'pesan' => 'Produk tidak ditemukan atau sedang nonaktif.',
            ], 404);
        }

        $produk->load(['kategori:id,nama,kode', 'satuan:id,nama,singkatan']);

        return response()->json([
            'produk' => $this->formatProdukPublik($produk),
        ]);
    }

    private function formatProdukPublik(Produk $produk): array
    {
        $stok = (int) $produk->stok;
        $statusStok = match (true) {
            $stok <= 0 => 'habis',
            $stok <= (int) $produk->stok_minimum => 'menipis',
            default => 'tersedia',
        };

        return [
            'id' => $produk->id,
            'kode_sku' => $produk->kode_sku,
            'nama' => $produk->nama,
            'foto_url' => $produk->foto_url,
            'harga_jual' => (int) $produk->harga_jual,
            'stok' => $stok,
            'stok_minimum' => (int) $produk->stok_minimum,
            'status_stok' => $statusStok,
            'kategori' => $produk->kategori ? [
                'id' => $produk->kategori->id,
                'nama' => $produk->kategori->nama,
                'kode' => $produk->kategori->kode,
            ] : null,
            'satuan' => $produk->satuan ? [
                'id' => $produk->satuan->id,
                'nama' => $produk->satuan->nama,
                'singkatan' => $produk->satuan->singkatan,
            ] : null,
        ];
    }
}
