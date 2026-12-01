<?php

namespace App\Http\Controllers;

use App\Http\Requests\Keuangan\SimpanTransaksiKeuanganRequest;
use App\Models\KategoriKeuangan;
use App\Models\TransaksiKeuangan;
use App\Services\LayananAktivitas;
use App\Services\LayananKeuangan;
use App\Services\LayananLaporan;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class KeuanganController extends Controller
{
    public function __construct(
        private readonly LayananKeuangan $layananKeuangan,
        private readonly LayananLaporan $layananLaporan,
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function index(Request $request): Response
    {
        $mulai = $request->query('tanggal_mulai') ?: now()->startOfMonth()->toDateString();
        $selesai = $request->query('tanggal_selesai') ?: now()->toDateString();
        $jenis = $request->query('jenis', '');

        $daftarTransaksi = TransaksiKeuangan::query()
            ->with(['pencatat:id,name', 'penjualan:id,kode_transaksi'])
            ->whereBetween('tanggal_transaksi', [$mulai, $selesai])
            ->when($jenis !== '', fn ($q) => $q->where('jenis', $jenis))
            ->latest('tanggal_transaksi')
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        $ringkasan = $this->layananLaporan->ringkasanKeuangan($mulai, $selesai);
        $kategoriKeuangan = KategoriKeuangan::query()
            ->where('aktif', true)
            ->orderBy('nama')
            ->get(['id', 'nama', 'jenis']);

        return Inertia::render('Keuangan/Index', [
            'daftarTransaksi' => $daftarTransaksi,
            'ringkasan' => $ringkasan,
            'daftarKategoriKeuangan' => $kategoriKeuangan,
            'filter' => [
                'tanggal_mulai' => $mulai,
                'tanggal_selesai' => $selesai,
                'jenis' => $jenis,
            ],
        ]);
    }

    public function store(SimpanTransaksiKeuanganRequest $request): RedirectResponse
    {
        $this->layananKeuangan->catatTransaksi($request->user(), $request->validated());

        return back()->with('sukses', 'Transaksi keuangan berhasil dicatat.');
    }

    public function destroy(Request $request, TransaksiKeuangan $transaksiKeuangan): RedirectResponse
    {
        $this->authorize('delete', $transaksiKeuangan);

        $kode = $transaksiKeuangan->kode_keuangan;
        $transaksiKeuangan->delete();

        $this->layananAktivitas->catat(
            $request->user(),
            'keuangan',
            'hapus_keuangan',
            "Menghapus catatan keuangan manual {$kode}",
        );

        return back()->with('sukses', "Catatan keuangan {$kode} berhasil dihapus.");
    }
}
