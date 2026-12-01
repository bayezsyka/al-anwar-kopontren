<?php

namespace App\Http\Controllers;

use App\Enums\PeranPengguna;
use App\Http\Requests\Pengguna\PerbaruiPenggunaRequest;
use App\Http\Requests\Pengguna\ResetPasswordPenggunaRequest;
use App\Http\Requests\Pengguna\SimpanPenggunaRequest;
use App\Models\User;
use App\Services\LayananAktivitas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Hash;
use Inertia\Inertia;
use Inertia\Response;

class PenggunaController extends Controller
{
    public function __construct(
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function index(): Response
    {
        $daftarPengguna = User::query()
            ->orderByDesc('aktif')
            ->orderBy('name')
            ->get([
                'id',
                'name',
                'nama_pengguna',
                'email',
                'peran',
                'aktif',
                'terakhir_login_pada',
                'created_at',
            ]);

        return Inertia::render('Pengguna/Index', [
            'daftarPengguna' => $daftarPengguna,
            'daftarPeran' => collect(PeranPengguna::cases())->map(fn (PeranPengguna $p) => [
                'nilai' => $p->value,
                'label' => $p->label(),
            ]),
        ]);
    }

    public function store(SimpanPenggunaRequest $request): RedirectResponse
    {
        $data = $request->validated();

        $penggunaBaru = User::query()->create([
            'name' => trim($data['name']),
            'nama_pengguna' => ! empty($data['nama_pengguna']) ? strtolower(trim($data['nama_pengguna'])) : null,
            'email' => strtolower(trim($data['email'])),
            'peran' => $data['peran'],
            'aktif' => (bool) ($data['aktif'] ?? true),
            'password' => Hash::make($data['password']),
            'email_verified_at' => now(),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'pengguna',
            'tambah_pengguna',
            "Menambahkan akun {$penggunaBaru->name} ({$penggunaBaru->peran->label()})",
            $penggunaBaru,
        );

        return back()->with('sukses', "Akun {$penggunaBaru->name} berhasil dibuat.");
    }

    public function update(PerbaruiPenggunaRequest $request, User $pengguna): RedirectResponse
    {
        $data = $request->validated();
        $aktifBaru = (bool) ($data['aktif'] ?? $pengguna->aktif);

        if ($request->user()->id === $pengguna->id && ! $aktifBaru) {
            return back()->withErrors([
                'aktif' => 'Anda tidak dapat menonaktifkan akun Anda sendiri.',
            ]);
        }

        if ($request->user()->id === $pengguna->id && $data['peran'] !== PeranPengguna::Admin->value) {
            return back()->withErrors([
                'peran' => 'Anda tidak dapat menurunkan peran akun Anda sendiri.',
            ]);
        }

        $pengguna->update([
            'name' => trim($data['name']),
            'nama_pengguna' => ! empty($data['nama_pengguna']) ? strtolower(trim($data['nama_pengguna'])) : null,
            'email' => strtolower(trim($data['email'])),
            'peran' => $data['peran'],
            'aktif' => $aktifBaru,
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'pengguna',
            'ubah_pengguna',
            "Memperbarui akun {$pengguna->name} (status: ".($aktifBaru ? 'Aktif' : 'Nonaktif').')',
            $pengguna,
        );

        return back()->with('sukses', "Data akun {$pengguna->name} berhasil diperbarui.");
    }

    public function resetPassword(ResetPasswordPenggunaRequest $request, User $pengguna): RedirectResponse
    {
        $pengguna->update([
            'password' => Hash::make($request->validated('password')),
        ]);

        $this->layananAktivitas->catat(
            $request->user(),
            'pengguna',
            'reset_password',
            "Mereset kata sandi akun {$pengguna->name}",
            $pengguna,
        );

        return back()->with('sukses', "Kata sandi akun {$pengguna->name} berhasil direset.");
    }
}
