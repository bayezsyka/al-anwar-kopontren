<?php

namespace App\Http\Requests\Pengaturan;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanPengaturanRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->adalahAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'nama_koperasi' => ['required', 'string', 'max:150'],
            'subjudul' => ['nullable', 'string', 'max:200'],
            'alamat' => ['nullable', 'string', 'max:500'],
            'telepon' => ['nullable', 'string', 'max:50'],
            'email' => ['nullable', 'email', 'max:150'],
            'lebar_kertas_struk' => ['required', Rule::in(['58mm', '80mm'])],
            'header_struk' => ['nullable', 'string', 'max:500'],
            'footer_struk' => ['nullable', 'string', 'max:500'],
            'tampilkan_logo_struk' => ['required', 'boolean'],
            'tampilkan_kasir_struk' => ['required', 'boolean'],
            'info_rekening_transfer' => ['nullable', 'string', 'max:500'],
            'info_qris' => ['nullable', 'string', 'max:500'],
            'ambang_stok_menipis_default' => ['required', 'integer', 'min:0', 'max:1000'],
        ];
    }
}
