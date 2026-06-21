<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Artikel;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ArtikelController extends Controller
{
    use ApiResponse;

    /**
     * Menampilkan daftar semua Artikel.
     * Menggunakan 'with' untuk mengambil data Author dan Jurnal (Eager Loading)
     * agar kita bisa menampilkan nama mereka di Frontend, bukan cuma angka ID.
     */
    public function index()
    {
        $artikels = Artikel::with(['author', 'jurnal'])->latest()->get();
        return $this->successResponse($artikels, 'Data artikel berhasil diambil.');
    }

    /**
     * Menyimpan data Artikel baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'judul' => 'required|string|max:255',
            'author_id' => 'required|exists:authors,id',
            'jurnal_id' => 'required|exists:jurnals,id',
            'status_review' => 'required|string',
            'status_pembayaran' => 'required|string'
        ]);

        $artikel = Artikel::create($request->all());
        
        // Load relasi agar data lengkap saat dikembalikan ke React
        $artikel->load(['author', 'jurnal']);

        return $this->successResponse($artikel, 'Data artikel berhasil ditambahkan.', 201);
    }

    /**
     * Menampilkan satu data Artikel spesifik.
     */
    public function show(Artikel $artikel)
    {
        $artikel->load(['author', 'jurnal']);
        return $this->successResponse($artikel, 'Detail artikel berhasil diambil.');
    }

    /**
     * Memperbarui data Artikel.
     */
    public function update(Request $request, Artikel $artikel)
    {
        $request->validate([
            'judul' => 'required|string|max:255',
            'author_id' => 'required|exists:authors,id',
            'jurnal_id' => 'required|exists:jurnals,id',
            'status_review' => 'required|string',
            'status_pembayaran' => 'required|string'
        ]);

        $artikel->update($request->all());
        $artikel->load(['author', 'jurnal']);

        return $this->successResponse($artikel, 'Data artikel berhasil diperbarui.');
    }

    /**
     * Menghapus data Artikel.
     */
    public function destroy(Artikel $artikel)
    {
        $artikel->delete();
        return $this->successResponse(null, 'Data artikel berhasil dihapus.');
    }
}
