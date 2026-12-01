<?php

namespace App\Http\Controllers;

use App\Enums\MetodePembayaran;
use App\Enums\StatusPembayaran;
use App\Http\Requests\Pembayaran\KonfirmasiPembayaranRequest;
use App\Http\Requests\Pembayaran\ProsesPembayaranRequest;
use App\Models\Pembayaran;
use App\Models\PengaturanKoperasi;
use App\Models\Penjualan;
use App\Services\LayananPembayaran;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PembayaranController extends Controller
{
    public function __construct(
        private readonly LayananPembayaran $layananPembayaran,
    ) {}

    public function index(Request $request): Response
    {
        $status = $request->query('status', '');
        $metode = $request->query('metode', '');
        $cari = trim((string) $request->query('cari', ''));

        $daftarPembayaran = Pembayaran::query()
            ->with(['penjualan:id,kode_transaksi,total_akhir,nama_pelanggan,kasir_id,waktu_transaksi', 'penjualan.kasir:id,name', 'pengonfirmasi:id,name'])
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($metode !== '', fn ($q) => $q->where('metode', $metode))
            ->when($cari !== '', function ($q) use ($cari) {
                $q->where(function ($sub) use ($cari) {
                    $sub->where('kode_pembayaran', 'like', "%{$cari}%")
                        ->orWhere('nomor_referensi', 'like', "%{$cari}%")
                        ->orWhereHas('penjualan', fn ($p) => $p->where('kode_transaksi', 'like', "%{$cari}%"));
                });
            })
            ->orderByRaw("CASE WHEN status = 'menunggu_konfirmasi' THEN 0 ELSE 1 END")
            ->latest('id')
            ->paginate(20)
            ->withQueryString();

        $jumlahMenunggu = Pembayaran::query()
            ->where('status', StatusPembayaran::MenungguKonfirmasi)
            ->count();

        $pengaturan = PengaturanKoperasi::ambilAktif();

        return Inertia::render('Pembayaran/Index', [
            'daftarPembayaran' => $daftarPembayaran,
            'jumlahMenunggu' => $jumlahMenunggu,
            'infoPembayaran' => [
                'info_rekening_transfer' => $pengaturan->info_rekening_transfer,
                'info_qris' => $pengaturan->info_qris,
            ],
            'filter' => [
                'status' => $status,
                'metode' => $metode,
                'cari' => $cari,
            ],
            'daftarMetode' => collect(MetodePembayaran::cases())->map(fn (MetodePembayaran $m) => [
                'nilai' => $m->value,
                'label' => $m->label(),
            ]),
        ]);
    }

    public function proses(ProsesPembayaranRequest $request, Penjualan $penjualan): RedirectResponse
    {
        $this->authorize('process', Pembayaran::class);

        $pembayaran = $this->layananPembayaran->prosesPembayaran(
            $penjualan,
            $request->user(),
            $request->validated(),
        );

        return back()->with('sukses', "Pembayaran {$pembayaran->kode_pembayaran} berhasil diproses.");
    }

    public function konfirmasi(KonfirmasiPembayaranRequest $request, Pembayaran $pembayaran): RedirectResponse
    {
        $this->authorize('confirm', $pembayaran);

        $data = $request->validated();
        $this->layananPembayaran->konfirmasiPembayaran(
            $pembayaran,
            $request->user(),
            $data['nomor_referensi'] ?? null,
            $data['catatan'] ?? null,
        );

        return back()->with('sukses', "Pembayaran {$pembayaran->kode_pembayaran} telah dikonfirmasi lunas.");
    }

    public function batalkan(Request $request, Pembayaran $pembayaran): RedirectResponse
    {
        $this->authorize('confirm', $pembayaran);

        $request->validate([
            'alasan' => ['nullable', 'string', 'max:255'],
        ]);

        $this->layananPembayaran->batalkanPembayaran(
            $pembayaran,
            $request->user(),
            $request->input('alasan'),
        );

        return back()->with('sukses', "Pembayaran {$pembayaran->kode_pembayaran} dibatalkan dan stok dikembalikan.");
    }
}
