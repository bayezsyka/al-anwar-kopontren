<?php

namespace App\Providers;

use App\Models\Pembayaran;
use App\Models\PengaturanKoperasi;
use App\Models\Penjualan;
use App\Models\Produk;
use App\Models\TransaksiKeuangan;
use App\Models\User;
use App\Policies\PembayaranPolicy;
use App\Policies\PengaturanKoperasiPolicy;
use App\Policies\PenjualanPolicy;
use App\Policies\ProdukPolicy;
use App\Policies\TransaksiKeuanganPolicy;
use App\Policies\UserPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);

        Gate::policy(Produk::class, ProdukPolicy::class);
        Gate::policy(Penjualan::class, PenjualanPolicy::class);
        Gate::policy(Pembayaran::class, PembayaranPolicy::class);
        Gate::policy(TransaksiKeuangan::class, TransaksiKeuanganPolicy::class);
        Gate::policy(User::class, UserPolicy::class);
        Gate::policy(PengaturanKoperasi::class, PengaturanKoperasiPolicy::class);
    }
}
