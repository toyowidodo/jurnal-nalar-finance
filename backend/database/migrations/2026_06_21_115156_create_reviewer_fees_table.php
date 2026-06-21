<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('reviewer_fees', function (Blueprint $table) {
            $table->id();
            $table->string('nama_reviewer');
            $table->foreignId('artikel_id')->constrained('artikels')->onDelete('cascade');
            $table->decimal('nominal', 15, 2);
            $table->string('status_pembayaran')->default('belum_bayar'); // belum_bayar, lunas
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('reviewer_fees');
    }
};
