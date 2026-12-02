<?php

use App\Http\Controllers\Api\KatalogPublikController;
use Illuminate\Support\Facades\Route;

Route::middleware('throttle:120,1')->group(function () {
    Route::get('/katalog', [KatalogPublikController::class, 'index'])->name('api.katalog.index');
    Route::get('/katalog/{produk}', [KatalogPublikController::class, 'show'])->name('api.katalog.show');
});
