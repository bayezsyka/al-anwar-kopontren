<?php

namespace App\Enums;

enum JenisMutasiStok: string
{
    case Masuk = 'masuk';
    case Keluar = 'keluar';
    case Penyesuaian = 'penyesuaian';
    case Penjualan = 'penjualan';
    case Pembatalan = 'pembatalan';
    case TransferKeDisplay = 'transfer_ke_display';
    case TransferKeGudang = 'transfer_ke_gudang';
    case Rusak = 'rusak';
    case Kedaluwarsa = 'kedaluwarsa';

    public function label(): string
    {
        return match ($this) {
            self::Masuk => 'Stok Masuk',
            self::Keluar => 'Stok Keluar',
            self::Penyesuaian => 'Penyesuaian Stok',
            self::Penjualan => 'Penjualan',
            self::Pembatalan => 'Pembatalan Penjualan',
            self::TransferKeDisplay => 'Pindah ke Display',
            self::TransferKeGudang => 'Pindah ke Gudang',
            self::Rusak => 'Barang Rusak',
            self::Kedaluwarsa => 'Barang Kedaluwarsa',
        };
    }
}
