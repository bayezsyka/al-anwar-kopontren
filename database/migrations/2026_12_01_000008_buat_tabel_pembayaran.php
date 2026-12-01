<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('pembayaran', function (Blueprint $table) {
            $table->id();
            $table->string('kode_pembayaran')->unique();
            $table->foreignId('penjualan_id')->constrained('penjualan')->cascadeOnDelete();
            $table->string('metode')->index();
            $table->string('status')->index();
            $table->unsignedBigInteger('nominal_tagihan');
            $table->unsignedBigInteger('nominal_dibayar')->default(0);
            $table->unsignedBigInteger('kembalian')->default(0);
            $table->string('nomor_referensi')->nullable();
            $table->string('referensi_eksternal')->nullable()->index();
            $table->foreignId('dikonfirmasi_oleh')->nullable()->constrained('users');
            $table->timestamp('waktu_konfirmasi')->nullable();
            $table->string('catatan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('pembayaran');
    }
};
