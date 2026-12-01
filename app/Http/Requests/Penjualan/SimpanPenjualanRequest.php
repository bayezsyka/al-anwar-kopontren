<?php

namespace App\Http\Requests\Penjualan;

use App\Enums\MetodePembayaran;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SimpanPenjualanRequest extends FormRequest
{
    public function authorize(): bool
    {
        $pengguna = $this->user();

        return $pengguna && ($pengguna->adalahAdmin() || $pengguna->adalahKasir());
    }

    public function rules(): array
    {
        return [
            'kunci_idempotensi' => ['required', 'string', 'max:100'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.produk_id' => ['required', 'integer', 'exists:produk,id'],
            'items.*.jumlah' => ['required', 'integer', 'min:1'],
            'diskon' => ['nullable', 'integer', 'min:0'],
            'referensi_pelanggan_eksternal' => ['nullable', 'string', 'max:100'],
            'tipe_pelanggan_eksternal' => ['nullable', 'string', 'max:50'],
            'nama_pelanggan' => ['nullable', 'string', 'max:120'],
            'catatan' => ['nullable', 'string', 'max:500'],
            'metode_pembayaran' => ['required', Rule::in(MetodePembayaran::daftarNilai())],
            'nominal_dibayar' => ['nullable', 'integer', 'min:0'],
            'nomor_referensi' => ['nullable', 'string', 'max:120'],
            'konfirmasi_sekarang' => ['sometimes', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'items.required' => 'Keranjang belanja masih kosong.',
            'items.min' => 'Minimal harus ada 1 item dalam transaksi.',
            'items.*.jumlah.min' => 'Jumlah barang minimal 1.',
            'metode_pembayaran.required' => 'Metode pembayaran wajib dipilih.',
        ];
    }
}
