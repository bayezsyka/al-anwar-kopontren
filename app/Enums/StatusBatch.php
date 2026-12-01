<?php

namespace App\Enums;

enum StatusBatch: string
{
    case Aktif = 'aktif';
    case Habis = 'habis';
    case Rusak = 'rusak';
    case Kedaluwarsa = 'kedaluwarsa';

    public function label(): string
    {
        return match ($this) {
            self::Aktif => 'Aktif',
            self::Habis => 'Habis',
            self::Rusak => 'Rusak',
            self::Kedaluwarsa => 'Kedaluwarsa',
        };
    }
}
