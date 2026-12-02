<?php

namespace App\Http\Requests\Produk;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanProdukRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->adalahAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $angka = [];

        foreach (['harga_beli', 'harga_jual', 'stok', 'stok_minimum'] as $kolom) {
            $nilai = $this->input($kolom);

            if (is_string($nilai) && ctype_digit($nilai)) {
                $angka[$kolom] = ltrim($nilai, '0') ?: '0';
            }
        }

        $this->merge($angka);
    }

    public function rules(): array
    {
        $produkId = $this->route('produk')?->id;

        return [
            'kategori_produk_id' => ['required', 'exists:kategori_produk,id'],
            'satuan_produk_id' => ['required', 'exists:satuan_produk,id'],
            'kode_sku' => ['nullable', 'string', 'max:60', Rule::unique('produk', 'kode_sku')->ignore($produkId)],
            'barcode' => ['nullable', 'string', 'max:100', Rule::unique('produk', 'barcode')->ignore($produkId)],
            'nama' => ['required', 'string', 'max:150'],
            'foto' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'hapus_foto' => ['sometimes', 'boolean'],
            'harga_beli' => ['required', 'integer', 'min:0'],
            'harga_jual' => ['required', 'integer', 'min:0'],
            'stok' => [$produkId ? 'sometimes' : 'required', 'integer', 'min:0'],
            'stok_minimum' => ['required', 'integer', 'min:0'],
            'aktif' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'kategori_produk_id.required' => 'Kategori produk wajib dipilih.',
            'satuan_produk_id.required' => 'Satuan produk wajib dipilih.',
            'kode_sku.unique' => 'Kode SKU sudah digunakan produk lain.',
            'barcode.unique' => 'Barcode sudah terdaftar pada produk lain.',
            'nama.required' => 'Nama produk wajib diisi.',
            'foto.image' => 'File foto produk harus berupa gambar.',
            'foto.mimes' => 'Format foto produk harus JPG, JPEG, PNG, atau WEBP.',
            'foto.max' => 'Ukuran foto produk maksimal 5 MB.',
            'harga_beli.required' => 'Harga beli wajib diisi.',
            'harga_beli.integer' => 'Harga beli harus berupa angka bulat tanpa titik atau koma.',
            'harga_jual.required' => 'Harga jual wajib diisi.',
            'harga_jual.integer' => 'Harga jual harus berupa angka bulat tanpa titik atau koma.',
            'stok.required' => 'Stok awal wajib diisi.',
            'stok.integer' => 'Stok awal harus berupa angka bulat.',
            'stok_minimum.required' => 'Batas stok minimum wajib diisi.',
            'stok_minimum.integer' => 'Stok minimum harus berupa angka bulat.',
        ];
    }
}
