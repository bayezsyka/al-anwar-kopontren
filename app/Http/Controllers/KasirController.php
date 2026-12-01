<?php

namespace App\Http\Controllers;

use App\Enums\LokasiStok;
use App\Enums\MetodePembayaran;
use App\Enums\StatusBatch;
use App\Http\Requests\Penjualan\SimpanPenjualanRequest;
use App\Models\KategoriProduk;
use App\Models\PengaturanKoperasi;
use App\Models\Penjualan;
use App\Models\Produk;
use App\Services\LayananInventaris;
use App\Services\LayananPembayaran;
use App\Services\LayananPenjualan;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class KasirController extends Controller
{
    public function __construct(
        private readonly LayananPenjualan $layananPenjualan,
        private readonly LayananPembayaran $layananPembayaran,
        private readonly LayananInventaris $layananInventaris,
    ) {}

    public function index(Request $request): Response
    {
        $produkAktif = Produk::query()
            ->with(['kategori:id,nama', 'satuan:id,nama,singkatan'])
            ->withSum([
                'batchInventaris as stok_display' => fn ($q) => $q
                    ->where('lokasi', LokasiStok::Display)
                    ->where('status', StatusBatch::Aktif),
            ], 'jumlah_sisa')
            ->withSum([
                'batchInventaris as stok_gudang' => fn ($q) => $q
                    ->where('lokasi', LokasiStok::Gudang)
                    ->where('status', StatusBatch::Aktif),
            ], 'jumlah_sisa')
            ->aktif()
            ->orderBy('nama')
            ->get([
                'id',
                'kategori_produk_id',
                'satuan_produk_id',
                'kode_sku',
                'barcode',
                'nama',
                'foto',
                'harga_jual',
                'stok',
                'stok_minimum',
            ])
            ->map(function (Produk $p) {
                if (! $p->batchInventaris()->exists() && $p->stok > 0) {
                    $this->layananInventaris->pastikanBatchAwalTersinkron($p);
                    $p->stok_display = $p->stok;
                    $p->stok_gudang = 0;
                } else {
                    $p->stok_display = (int) ($p->stok_display ?? 0);
                    $p->stok_gudang = (int) ($p->stok_gudang ?? 0);
                }

                return $p;
            });

        $kategori = KategoriProduk::query()
            ->where('aktif', true)
            ->orderBy('nama')
            ->get(['id', 'nama', 'kode']);

        $penjualanTerbaru = Penjualan::query()
            ->with(['pembayaran', 'kasir:id,name'])
            ->latest('waktu_transaksi')
            ->limit(8)
            ->get();

        $transaksiTerbaru = null;
        if ($idBaru = $request->session()->get('transaksi_terbaru_id')) {
            $transaksiTerbaru = Penjualan::query()
                ->with(['detailPenjualan', 'pembayaran', 'kasir:id,name'])
                ->find($idBaru);
        }

        $pengaturan = PengaturanKoperasi::ambilAktif();

        return Inertia::render('Kasir/Index', [
            'daftarProduk' => $produkAktif,
            'daftarKategori' => $kategori,
            'penjualanTerbaru' => $penjualanTerbaru,
            'transaksiTerbaru' => $transaksiTerbaru,
            'pengaturanStruk' => [
                'nama_koperasi' => $pengaturan->nama_koperasi,
                'subjudul' => $pengaturan->subjudul,
                'alamat' => $pengaturan->alamat,
                'telepon' => $pengaturan->telepon,
                'lebar_kertas_struk' => $pengaturan->lebar_kertas_struk,
                'info_rekening_transfer' => $pengaturan->info_rekening_transfer,
                'info_qris' => $pengaturan->info_qris,
            ],
            'metodePembayaran' => collect(MetodePembayaran::cases())->map(fn (MetodePembayaran $m) => [
                'nilai' => $m->value,
                'label' => $m->label(),
            ]),
        ]);
    }

    public function cariBarcode(Request $request): JsonResponse
    {
        $kode = trim((string) $request->query('kode', ''));

        if ($kode === '') {
            return response()->json(['produk' => null]);
        }

        $produk = Produk::query()
            ->with(['kategori:id,nama', 'satuan:id,nama,singkatan'])
            ->withSum([
                'batchInventaris as stok_display' => fn ($q) => $q
                    ->where('lokasi', LokasiStok::Display)
                    ->where('status', StatusBatch::Aktif),
            ], 'jumlah_sisa')
            ->withSum([
                'batchInventaris as stok_gudang' => fn ($q) => $q
                    ->where('lokasi', LokasiStok::Gudang)
                    ->where('status', StatusBatch::Aktif),
            ], 'jumlah_sisa')
            ->aktif()
            ->where(function ($query) use ($kode) {
                $query->where('barcode', $kode)
                    ->orWhere('kode_sku', $kode);
            })
            ->first();

        if ($produk) {
            $produk->stok_display = (int) ($produk->stok_display ?? $produk->stok);
            $produk->stok_gudang = (int) ($produk->stok_gudang ?? 0);
        }

        return response()->json(['produk' => $produk]);
    }

    public function store(SimpanPenjualanRequest $request): RedirectResponse
    {
        $pengguna = $request->user();
        $validated = $request->validated();

        // Pembentukan penjualan & pemrosesan pembayaran berjalan atomik namun tetap terpisah di level service.
        $penjualan = DB::transaction(function () use ($pengguna, $validated) {
            $penjualanBaru = $this->layananPenjualan->buatPenjualan($pengguna, $validated);

            if (! $penjualanBaru->pembayaran) {
                $this->layananPembayaran->prosesPembayaran($penjualanBaru, $pengguna, [
                    'metode' => $validated['metode_pembayaran'],
                    'nominal_dibayar' => $validated['nominal_dibayar'] ?? $penjualanBaru->total_akhir,
                    'nomor_referensi' => $validated['nomor_referensi'] ?? null,
                    'konfirmasi_sekarang' => (bool) ($validated['konfirmasi_sekarang'] ?? false),
                    'catatan' => $validated['catatan'] ?? null,
                ]);
            }

            return $penjualanBaru->fresh(['detailPenjualan', 'pembayaran']);
        });

        $pesan = $penjualan->pembayaran?->status?->value === 'lunas'
            ? "Transaksi {$penjualan->kode_transaksi} berhasil diselesaikan."
            : "Transaksi {$penjualan->kode_transaksi} tersimpan dan menunggu konfirmasi pembayaran.";

        return redirect()
            ->route('kasir.index')
            ->with('sukses', $pesan)
            ->with('transaksi_terbaru_id', $penjualan->id);
    }
}
