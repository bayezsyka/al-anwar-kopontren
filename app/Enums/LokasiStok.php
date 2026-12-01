<?php

namespace App\Enums;

enum LokasiStok: string
{
    case Display = 'display';
    case Gudang = 'gudang';

    public function label(): string
    {
        return match ($this) {
            self::Display => 'Display / Rak Toko',
            self::Gudang => 'Gudang',
        };
    }

    public static function daftarNilai(): array
    {
        return array_column(self::cases(), 'value');
    }
}
