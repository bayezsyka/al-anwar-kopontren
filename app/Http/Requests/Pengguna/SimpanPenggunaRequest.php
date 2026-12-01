<?php

namespace App\Http\Requests\Pengguna;

use App\Enums\PeranPengguna;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class SimpanPenggunaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->adalahAdmin() ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:120'],
            'nama_pengguna' => ['nullable', 'string', 'max:60', 'alpha_dash', Rule::unique('users', 'nama_pengguna')],
            'email' => ['required', 'string', 'email', 'max:150', Rule::unique('users', 'email')],
            'peran' => ['required', Rule::in(PeranPengguna::daftarNilai())],
            'aktif' => ['sometimes', 'boolean'],
            'password' => ['required', 'confirmed', Password::min(8)],
        ];
    }
}
