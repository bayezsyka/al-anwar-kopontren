<?php

namespace App\Enums;

enum StatusPembayaran: string
{
    case MenungguKonfirmasi = 'menunggu_konfirmasi';
    case Lunas = 'lunas';
    case Dibatalkan = 'dibatalkan';

    public function label(): string
    {
        return match ($this) {
            self::MenungguKonfirmasi => 'Menunggu Konfirmasi',
            self::Lunas => 'Lunas',
            self::Dibatalkan => 'Dibatalkan',
        };
    }
}
