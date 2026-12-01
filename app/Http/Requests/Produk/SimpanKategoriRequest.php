<?php

namespace App\Http\Requests\Produk;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanKategoriRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->adalahAdmin() ?? false;
    }

    public function rules(): array
    {
        $kategoriId = $this->route('kategori')?->id;

        return [
            'nama' => ['required', 'string', 'max:100', Rule::unique('kategori_produk', 'nama')->ignore($kategoriId)],
            'kode' => ['nullable', 'string', 'max:30', Rule::unique('kategori_produk', 'kode')->ignore($kategoriId)],
            'keterangan' => ['nullable', 'string', 'max:255'],
            'aktif' => ['sometimes', 'boolean'],
        ];
    }
}
