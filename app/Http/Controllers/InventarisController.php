<?php

namespace App\Http\Controllers;

use App\Enums\JenisMutasiStok;
use App\Enums\LokasiStok;
use App\Enums\StatusBatch;
use App\Http\Requests\Inventaris\SimpanMutasiStokRequest;
use App\Models\BatchInventaris;
use App\Models\MutasiStok;
use App\Models\Produk;
use App\Services\LayananInventaris;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class InventarisController extends Controller
{
    public function __construct(
        private readonly LayananInventaris $layananInventaris,
    ) {}

    public function index(Request $request): Response
    {
        $produkId = $request->query('produk_id');
        $jenis = $request->query('jenis');
        $lokasi = $request->query('lokasi', '');
        $statusBatch = $request->query('status_batch', '');
        $cariBatch = trim((string) $request->query('cari_batch', ''));

        $daftarMutasi = MutasiStok::query()
            ->with([
                'produk:id,nama,kode_sku,satuan_produk_id',
                'produk.satuan:id,singkatan',
                'batch:id,nomor_batch,lokasi',
                'pengguna:id,name',
            ])
            ->when($produkId, fn ($q) => $q->where('produk_id', $produkId))
            ->when($jenis, fn ($q) => $q->where('jenis', $jenis))
            ->latest('id')
            ->paginate(20, ['*'], 'halaman_mutasi')
            ->withQueryString();

        $daftarBatch = BatchInventaris::query()
            ->with(['produk:id,nama,kode_sku,satuan_produk_id', 'produk.satuan:id,singkatan'])
            ->when($cariBatch !== '', function ($query) use ($cariBatch) {
                $query->where(function ($sub) use ($cariBatch) {
                    $sub->where('nomor_batch', 'like', "%{$cariBatch}%")
                        ->orWhereHas('produk', function ($pq) use ($cariBatch) {
                            $pq->where('nama', 'like', "%{$cariBatch}%")
                                ->orWhere('kode_sku', 'like', "%{$cariBatch}%")
                                ->orWhere('barcode', 'like', "%{$cariBatch}%");
                        });
                });
            })
            ->when($lokasi !== '', fn ($q) => $q->where('lokasi', $lokasi))
            ->when(
                $statusBatch !== '',
                fn ($q) => $q->where('status', $statusBatch),
                fn ($q) => $q->whereIn('status', [StatusBatch::Aktif->value, StatusBatch::Kedaluwarsa->value, StatusBatch::Rusak->value]),
            )
            ->orderByRaw('CASE WHEN tanggal_kedaluwarsa IS NULL THEN 1 ELSE 0 END ASC')
            ->orderBy('tanggal_kedaluwarsa', 'asc')
            ->latest('id')
            ->paginate(15, ['*'], 'halaman_batch')
            ->withQueryString();

        $daftarProduk = Produk::query()
            ->with('satuan:id,singkatan')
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
            ->get(['id', 'nama', 'kode_sku', 'stok', 'stok_minimum', 'harga_beli', 'satuan_produk_id'])
            ->map(function (Produk $p) {
                $p->stok_display = (int) ($p->stok_display ?? 0);
                $p->stok_gudang = (int) ($p->stok_gudang ?? 0);

                return $p;
            });

        $sekarang = now()->startOfDay();
        $kedaluwarsa = BatchInventaris::query()
            ->where('status', StatusBatch::Aktif)
            ->where('jumlah_sisa', '>', 0)
            ->whereNotNull('tanggal_kedaluwarsa')
            ->where('tanggal_kedaluwarsa', '<', $sekarang->toDateString())
            ->count();

        $segera7 = BatchInventaris::query()
            ->where('status', StatusBatch::Aktif)
            ->where('jumlah_sisa', '>', 0)
            ->whereNotNull('tanggal_kedaluwarsa')
            ->whereBetween('tanggal_kedaluwarsa', [$sekarang->toDateString(), $sekarang->copy()->addDays(7)->toDateString()])
            ->count();

        $segera30 = BatchInventaris::query()
            ->where('status', StatusBatch::Aktif)
            ->where('jumlah_sisa', '>', 0)
            ->whereNotNull('tanggal_kedaluwarsa')
            ->whereBetween('tanggal_kedaluwarsa', [$sekarang->toDateString(), $sekarang->copy()->addDays(30)->toDateString()])
            ->count();

        $nilaiBerisiko = (int) BatchInventaris::query()
            ->where('status', StatusBatch::Aktif)
            ->where('jumlah_sisa', '>', 0)
            ->whereNotNull('tanggal_kedaluwarsa')
            ->where('tanggal_kedaluwarsa', '<=', $sekarang->copy()->addDays(30)->toDateString())
            ->sum(DB::raw('jumlah_sisa * harga_beli'));

        return Inertia::render('Inventaris/Index', [
            'daftarMutasi' => $daftarMutasi,
            'daftarBatch' => $daftarBatch,
            'daftarProduk' => $daftarProduk,
            'stokMenipis' => $daftarProduk->filter(fn (Produk $p) => $p->stok <= $p->stok_minimum)->values(),
            'statistikBatch' => [
                'kedaluwarsa' => $kedaluwarsa,
                'segera_7' => $segera7,
                'segera_30' => $segera30,
                'nilai_berisiko' => $nilaiBerisiko,
            ],
            'filter' => [
                'produk_id' => $produkId ? (int) $produkId : '',
                'jenis' => $jenis ?? '',
                'lokasi' => $lokasi,
                'status_batch' => $statusBatch,
                'cari_batch' => $cariBatch,
            ],
        ]);
    }

    public function store(SimpanMutasiStokRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $produk = Produk::query()->findOrFail($data['produk_id']);
        $jenis = JenisMutasiStok::from($data['jenis']);

        $this->layananInventaris->catatMutasi(
            $produk,
            $request->user(),
            $jenis,
            (int) $data['nilai'],
            $data['keterangan'] ?? null,
        );

        return back()->with('sukses', "Mutasi stok ({$jenis->label()}) untuk {$produk->nama} berhasil dicatat.");
    }

    public function restok(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'produk_id' => ['required', 'exists:produk,id'],
            'jumlah' => ['required', 'integer', 'min:1'],
            'lokasi' => ['required', Rule::in(LokasiStok::daftarNilai())],
            'harga_beli' => ['nullable', 'integer', 'min:0'],
            'tanggal_kedaluwarsa' => ['nullable', 'date'],
            'nomor_batch' => ['nullable', 'string', 'max:80'],
            'keterangan' => ['nullable', 'string', 'max:255'],
        ]);

        $produk = Produk::query()->findOrFail($data['produk_id']);
        $batch = $this->layananInventaris->restokBatch(
            $produk,
            $request->user(),
            (int) $data['jumlah'],
            LokasiStok::from($data['lokasi']),
            $data['tanggal_kedaluwarsa'] ?? null,
            isset($data['harga_beli']) ? (int) $data['harga_beli'] : null,
            $data['nomor_batch'] ?? null,
            $data['keterangan'] ?? null,
        );

        return back()->with('sukses', "Restok {$produk->nama} ke {$batch->lokasi->label()} berhasil dicatat.");
    }

    public function transfer(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'batch_id' => ['required', 'exists:batch_inventaris,id'],
            'jumlah' => ['required', 'integer', 'min:1'],
            'lokasi_tujuan' => ['required', Rule::in(LokasiStok::daftarNilai())],
            'keterangan' => ['nullable', 'string', 'max:255'],
        ]);

        $batch = BatchInventaris::query()->findOrFail($data['batch_id']);
        $this->layananInventaris->pindahLokasiStok(
            $batch,
            $request->user(),
            (int) $data['jumlah'],
            LokasiStok::from($data['lokasi_tujuan']),
            $data['keterangan'] ?? null,
        );

        return back()->with('sukses', 'Pemindahan lokasi stok berhasil diproses.');
    }

    public function tandaiStatus(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'batch_id' => ['required', 'exists:batch_inventaris,id'],
            'status' => ['required', Rule::in([StatusBatch::Rusak->value, StatusBatch::Kedaluwarsa->value])],
            'keterangan' => ['nullable', 'string', 'max:255'],
        ]);

        $batch = BatchInventaris::query()->findOrFail($data['batch_id']);
        $statusBaru = StatusBatch::from($data['status']);

        $this->layananInventaris->tandaiStatusBatch(
            $batch,
            $request->user(),
            $statusBaru,
            $data['keterangan'] ?? null,
        );

        return back()->with('sukses', "Batch {$batch->nomor_batch} ditandai sebagai {$statusBaru->label()}.");
    }

    public function rekomendasiTransfer(Produk $produk): JsonResponse
    {
        $batches = BatchInventaris::query()
            ->where('produk_id', $produk->id)
            ->where('lokasi', LokasiStok::Gudang)
            ->aktif()
            ->urutanFefo()
            ->get();

        return response()->json(['batches' => $batches]);
    }
}
