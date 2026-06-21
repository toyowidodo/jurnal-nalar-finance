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
        Schema::create('artikels', function (Blueprint $table) {
            $table->id();
            $table->string('judul');
            $table->foreignId('author_id')->constrained('authors')->onDelete('cascade');
            $table->foreignId('jurnal_id')->constrained('jurnals')->onDelete('cascade');
            $table->string('status_review')->default('under_review'); // under_review, accepted, rejected
            $table->string('status_pembayaran')->default('belum_bayar'); // belum_bayar, lunas
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('artikels');
    }
};
