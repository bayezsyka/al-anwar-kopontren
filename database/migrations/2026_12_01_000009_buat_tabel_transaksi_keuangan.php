<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('transaksi_keuangan', function (Blueprint $table) {
            $table->id();
            $table->string('kode_keuangan')->unique();
            $table->string('jenis')->index();
            $table->string('kategori')->index();
            $table->unsignedBigInteger('nominal');
            $table->date('tanggal_transaksi')->index();
            $table->foreignId('penjualan_id')->nullable()->unique()->constrained('penjualan')->nullOnDelete();
            $table->foreignId('pencatat_id')->constrained('users');
            $table->text('keterangan')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transaksi_keuangan');
    }
};
