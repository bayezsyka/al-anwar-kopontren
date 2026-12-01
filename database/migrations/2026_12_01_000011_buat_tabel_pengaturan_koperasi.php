<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pengaturan_koperasi', function (Blueprint $table) {
            $table->id();
            $table->string('nama_koperasi')->default('Kopontren Al-Anwar');
            $table->string('subjudul')->nullable();
            $table->text('alamat')->nullable();
            $table->string('telepon', 50)->nullable();
            $table->string('email')->nullable();
            $table->string('lebar_kertas_struk', 10)->default('58mm');
            $table->text('header_struk')->nullable();
            $table->text('footer_struk')->nullable();
            $table->boolean('tampilkan_logo_struk')->default(true);
            $table->boolean('tampilkan_kasir_struk')->default(true);
            $table->text('info_rekening_transfer')->nullable();
            $table->text('info_qris')->nullable();
            $table->unsignedInteger('ambang_stok_menipis_default')->default(5);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pengaturan_koperasi');
    }
};
