<?php

namespace App\Services;

use App\Enums\MetodePembayaran;
use App\Enums\StatusPembayaran;
use App\Enums\StatusPenjualan;
use App\Models\Pembayaran;
use App\Models\Penjualan;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LayananPembayaran
{
    public function __construct(
        private readonly LayananKeuangan $layananKeuangan,
        private readonly LayananPenjualan $layananPenjualan,
        private readonly LayananAktivitas $layananAktivitas,
    ) {}

    public function prosesPembayaran(Penjualan $penjualan, User $kasir, array $data): Pembayaran
    {
        return DB::transaction(function () use ($penjualan, $kasir, $data) {
            /** @var Penjualan $penjualanTerkunci */
            $penjualanTerkunci = Penjualan::query()->lockForUpdate()->findOrFail($penjualan->id);

            if ($penjualanTerkunci->status === StatusPenjualan::Dibatalkan) {
                throw ValidationException::withMessages([
                    'penjualan' => 'Penjualan yang sudah dibatalkan tidak dapat dibayar.',
                ]);
            }

            $sudahLunas = Pembayaran::query()
                ->where('penjualan_id', $penjualanTerkunci->id)
                ->where('status', StatusPembayaran::Lunas)
                ->exists();

            if ($penjualanTerkunci->status === StatusPenjualan::Selesai || $sudahLunas) {
                throw ValidationException::withMessages([
                    'penjualan' => 'Penjualan ini sudah lunas dan tidak dapat dibayar ganda.',
                ]);
            }

            $sedangMenunggu = Pembayaran::query()
                ->where('penjualan_id', $penjualanTerkunci->id)
                ->where('status', StatusPembayaran::MenungguKonfirmasi)
                ->exists();

            if ($sedangMenunggu) {
                throw ValidationException::withMessages([
                    'penjualan' => 'Penjualan ini masih memiliki pembayaran yang menunggu konfirmasi.',
                ]);
            }

            $metode = $data['metode'] instanceof MetodePembayaran
                ? $data['metode']
                : MetodePembayaran::from($data['metode']);

            $nominalTagihan = $penjualanTerkunci->total_akhir;
            $langsungLunas = $metode === MetodePembayaran::Tunai || (bool) ($data['konfirmasi_sekarang'] ?? false);

            if ($metode === MetodePembayaran::Tunai) {
                $nominalDibayar = (int) ($data['nominal_dibayar'] ?? 0);
                if ($nominalDibayar < $nominalTagihan) {
                    throw ValidationException::withMessages([
                        'nominal_dibayar' => 'Nominal tunai dibayar kurang dari total tagihan.',
                    ]);
                }
                $kembalian = $nominalDibayar - $nominalTagihan;
            } else {
                $nominalDibayar = $nominalTagihan;
                $kembalian = 0;
            }

            $pembayaran = Pembayaran::query()->create([
                'kode_pembayaran' => $this->buatKodeUnik(),
                'penjualan_id' => $penjualanTerkunci->id,
                'metode' => $metode,
                'status' => $langsungLunas ? StatusPembayaran::Lunas : StatusPembayaran::MenungguKonfirmasi,
                'nominal_tagihan' => $nominalTagihan,
                'nominal_dibayar' => $nominalDibayar,
                'kembalian' => $kembalian,
                'nomor_referensi' => $data['nomor_referensi'] ?? null,
                'referensi_eksternal' => $data['referensi_eksternal'] ?? null,
                'dikonfirmasi_oleh' => $langsungLunas ? $kasir->id : null,
                'waktu_konfirmasi' => $langsungLunas ? now() : null,
                'catatan' => $data['catatan'] ?? null,
            ]);

            if ($langsungLunas) {
                $penjualanTerkunci->update(['status' => StatusPenjualan::Selesai]);
                $this->layananKeuangan->catatPemasukanPenjualan($penjualanTerkunci, $kasir);
            }

            $statusLabel = $pembayaran->status->label();
            $this->layananAktivitas->catat(
                $kasir,
                'pembayaran',
                'proses_pembayaran',
                "Memproses pembayaran {$metode->label()} ({$statusLabel}) untuk {$penjualanTerkunci->kode_transaksi}",
                $pembayaran,
                [
                    'kode_pembayaran' => $pembayaran->kode_pembayaran,
                    'metode' => $metode->value,
                    'status' => $pembayaran->status->value,
                    'nominal_tagihan' => $nominalTagihan,
                ],
            );

            return $pembayaran->load(['penjualan.detailPenjualan', 'pengonfirmasi']);
        });
    }

    public function konfirmasiPembayaran(
        Pembayaran $pembayaran,
        User $pengonfirmasi,
        ?string $nomorReferensi = null,
        ?string $catatan = null,
    ): Pembayaran {
        return DB::transaction(function () use ($pembayaran, $pengonfirmasi, $nomorReferensi, $catatan) {
            /** @var Pembayaran $pembayaranTerkunci */
            $pembayaranTerkunci = Pembayaran::query()->lockForUpdate()->findOrFail($pembayaran->id);

            if ($pembayaranTerkunci->status === StatusPembayaran::Lunas) {
                throw ValidationException::withMessages([
                    'pembayaran' => 'Pembayaran ini sudah berstatus lunas.',
                ]);
            }

            if ($pembayaranTerkunci->status === StatusPembayaran::Dibatalkan) {
                throw ValidationException::withMessages([
                    'pembayaran' => 'Pembayaran yang sudah dibatalkan tidak dapat dikonfirmasi.',
                ]);
            }

            /** @var Penjualan $penjualan */
            $penjualan = Penjualan::query()->lockForUpdate()->findOrFail($pembayaranTerkunci->penjualan_id);

            $pembayaranTerkunci->update([
                'status' => StatusPembayaran::Lunas,
                'nominal_dibayar' => $pembayaranTerkunci->nominal_tagihan,
                'nomor_referensi' => $nomorReferensi !== null && $nomorReferensi !== '' ? $nomorReferensi : $pembayaranTerkunci->nomor_referensi,
                'catatan' => $catatan !== null && $catatan !== '' ? $catatan : $pembayaranTerkunci->catatan,
                'dikonfirmasi_oleh' => $pengonfirmasi->id,
                'waktu_konfirmasi' => now(),
            ]);

            $penjualan->update(['status' => StatusPenjualan::Selesai]);
            $this->layananKeuangan->catatPemasukanPenjualan($penjualan, $pengonfirmasi);

            $this->layananAktivitas->catat(
                $pengonfirmasi,
                'pembayaran',
                'konfirmasi_pembayaran',
                "Mengonfirmasi pembayaran {$pembayaranTerkunci->kode_pembayaran} ({$penjualan->kode_transaksi}) menjadi Lunas",
                $pembayaranTerkunci,
                [
                    'kode_pembayaran' => $pembayaranTerkunci->kode_pembayaran,
                    'nomor_referensi' => $pembayaranTerkunci->nomor_referensi,
                ],
            );

            return $pembayaranTerkunci->load(['penjualan.detailPenjualan', 'pengonfirmasi']);
        });
    }

    public function batalkanPembayaran(Pembayaran $pembayaran, User $pengguna, ?string $alasan = null): Pembayaran
    {
        return DB::transaction(function () use ($pembayaran, $pengguna, $alasan) {
            /** @var Pembayaran $pembayaranTerkunci */
            $pembayaranTerkunci = Pembayaran::query()->lockForUpdate()->findOrFail($pembayaran->id);

            if ($pembayaranTerkunci->status !== StatusPembayaran::MenungguKonfirmasi) {
                throw ValidationException::withMessages([
                    'pembayaran' => 'Hanya pembayaran yang menunggu konfirmasi yang dapat dibatalkan.',
                ]);
            }

            $pembayaranTerkunci->update([
                'status' => StatusPembayaran::Dibatalkan,
                'catatan' => $alasan ?: $pembayaranTerkunci->catatan,
            ]);

            $this->layananPenjualan->batalkanPenjualan($pembayaranTerkunci->penjualan, $pengguna, $alasan);

            $this->layananAktivitas->catat(
                $pengguna,
                'pembayaran',
                'batal_pembayaran',
                "Membatalkan pembayaran {$pembayaranTerkunci->kode_pembayaran}",
                $pembayaranTerkunci,
                ['alasan' => $alasan],
            );

            return $pembayaranTerkunci;
        });
    }

    private function buatKodeUnik(): string
    {
        do {
            $kode = 'PAY-'.now()->format('Ymd').'-'.strtoupper(Str::random(5));
        } while (Pembayaran::query()->where('kode_pembayaran', $kode)->exists());

        return $kode;
    }
}
