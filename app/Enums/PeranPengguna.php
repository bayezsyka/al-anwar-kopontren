<?php

namespace App\Enums;

enum PeranPengguna: string
{
    case Admin = 'admin';
    case Kasir = 'kasir';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrator',
            self::Kasir => 'Kasir',
        };
    }

    public static function daftarNilai(): array
    {
        return array_column(self::cases(), 'value');
    }
}
