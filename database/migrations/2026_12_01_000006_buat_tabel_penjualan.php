<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('penjualan', function (Blueprint $table) {
            $table->id();
            $table->string('kode_transaksi')->unique();
            $table->string('kunci_idempotensi', 100)->nullable()->unique();
            $table->foreignId('kasir_id')->constrained('users');
            $table->string('referensi_pelanggan_eksternal')->nullable()->index();
            $table->string('tipe_pelanggan_eksternal')->nullable();
            $table->string('nama_pelanggan')->nullable();
            $table->string('sumber_transaksi')->default('kasir_web');
            $table->unsignedBigInteger('subtotal');
            $table->unsignedBigInteger('diskon')->default(0);
            $table->unsignedBigInteger('total_akhir');
            $table->unsignedBigInteger('total_hpp')->default(0);
            $table->string('status')->index();
            $table->text('catatan')->nullable();
            $table->timestamp('waktu_transaksi')->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('penjualan');
    }
};
