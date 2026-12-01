<?php

namespace App\Http\Controllers;

use App\Services\LayananLaporan;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        private readonly LayananLaporan $layananLaporan,
    ) {}

    public function __invoke(): Response
    {
        $data = $this->layananLaporan->ringkasanDashboard();

        return Inertia::render('Dashboard', $data);
    }
}
