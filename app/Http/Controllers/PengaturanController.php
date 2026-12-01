<?php

namespace App\Http\Controllers;

use App\Http\Requests\Pengaturan\SimpanPengaturanRequest;
use App\Models\PengaturanKoperasi;
use App\Services\LayananAktivitas;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PengaturanController extends Controller
{
    public function __construct(
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function index(): Response
    {
        return Inertia::render('Pengaturan/Index', [
            'pengaturan' => PengaturanKoperasi::ambilAktif(),
        ]);
    }

    public function update(SimpanPengaturanRequest $request): RedirectResponse
    {
        $pengaturan = PengaturanKoperasi::ambilAktif();
        $pengaturan->update($request->validated());

        $this->layananAktivitas->catat(
            $request->user(),
            'pengaturan',
            'ubah_pengaturan',
            'Memperbarui identitas koperasi dan konfigurasi struk',
            $pengaturan,
        );

        return back()->with('sukses', 'Pengaturan koperasi dan struk berhasil disimpan.');
    }
}
