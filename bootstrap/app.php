<?php

use App\Http\Middleware\CekPeran;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\PastikanPenggunaAktif;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'peran' => CekPeran::class,
            'aktif' => PastikanPenggunaAktif::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->respond(function (Response $response, Throwable $exception, Request $request): Response {
            if ($response->getStatusCode() !== 419 || ! $request->routeIs('kasir.store') || ! $request->header('X-Inertia')) {
                return $response;
            }

            if ($request->user()) {
                return redirect()->route('kasir.index', status: 303)->withErrors([
                    'penjualan' => 'Sesi kasir diperbarui. Transaksi belum tersimpan. Periksa keranjang lalu tekan Proses Transaksi lagi.',
                ]);
            }

            $request->session()->put('url.intended', route('kasir.index'));

            return redirect()->route('login', status: 303)->with(
                'status',
                'Sesi kasir sudah habis dan transaksi belum tersimpan. Masuk lagi, lalu periksa keranjang sebelum memproses transaksi.',
            );
        });
    })->create();
