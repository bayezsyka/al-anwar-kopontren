<?php

namespace App\Http\Controllers;

use App\Models\PengaturanKoperasi;
use App\Models\Penjualan;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StrukController extends Controller
{
    public function show(Request $request, Penjualan $penjualan): Response
    {
        $this->authorize('view', $penjualan);

        $penjualan->load(['detailPenjualan', 'pembayaran.pengonfirmasi:id,name', 'kasir:id,name']);
        $pengaturan = PengaturanKoperasi::ambilAktif();

        $lebarKertas = in_array($request->query('ukuran'), ['58mm', '80mm'], true)
            ? $request->query('ukuran')
            : $pengaturan->lebar_kertas_struk;

        return Inertia::render('Struk/Cetak', [
            'penjualan' => $penjualan,
            'pengaturan' => $pengaturan,
            'lebarKertas' => $lebarKertas,
        ]);
    }
}
