<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Services\LayananAktivitas;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class AuthenticatedSessionController extends Controller
{
    public function __construct(
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function create(): Response
    {
        return Inertia::render('Auth/Login', [
            'canResetPassword' => false,
            'status' => session('status'),
        ]);
    }

    public function store(LoginRequest $request): RedirectResponse
    {
        $request->authenticate();

        $request->session()->regenerate();

        $pengguna = $request->user();
        $pengguna->update(['terakhir_login_pada' => now()]);

        $this->layananAktivitas->catat(
            $pengguna,
            'autentikasi',
            'login',
            "{$pengguna->name} masuk ke sistem POS",
            $pengguna,
            [],
            $request,
        );

        $tujuanDefault = $pengguna->adalahAdmin()
            ? route('dashboard', absolute: false)
            : route('kasir.index', absolute: false);

        return redirect()->intended($tujuanDefault);
    }

    public function destroy(Request $request): RedirectResponse
    {
        $pengguna = $request->user();

        if ($pengguna) {
            $this->layananAktivitas->catat(
                $pengguna,
                'autentikasi',
                'logout',
                "{$pengguna->name} keluar dari sistem POS",
                $pengguna,
                [],
                $request,
            );
        }

        Auth::guard('web')->logout();

        $request->session()->invalidate();

        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
