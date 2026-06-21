<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\EditorFee;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class EditorFeeController extends Controller
{
    use ApiResponse;

    /**
     * Menampilkan daftar semua Honor Editor.
     */
    public function index()
    {
        $fees = EditorFee::with('artikel')->latest()->get();
        return $this->successResponse($fees, 'Data honor editor berhasil diambil.');
    }

    /**
     * Menyimpan data Honor Editor baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama_editor'      => 'required|string|max:255',
            'artikel_id'       => 'nullable|exists:artikels,id',
            'nominal'          => 'required|numeric|min:0',
            'status_pembayaran'=> 'required|in:belum_bayar,lunas',
        ]);

        $fee = EditorFee::create($request->all());
        $fee->load('artikel');
        return $this->successResponse($fee, 'Data honor editor berhasil ditambahkan.', 201);
    }

    /**
     * Menampilkan satu data Honor Editor.
     */
    public function show(EditorFee $editorFee)
    {
        $editorFee->load('artikel');
        return $this->successResponse($editorFee, 'Detail honor editor berhasil diambil.');
    }

    /**
     * Memperbarui data Honor Editor.
     */
    public function update(Request $request, EditorFee $editorFee)
    {
        $request->validate([
            'nama_editor'      => 'required|string|max:255',
            'artikel_id'       => 'nullable|exists:artikels,id',
            'nominal'          => 'required|numeric|min:0',
            'status_pembayaran'=> 'required|in:belum_bayar,lunas',
        ]);

        $editorFee->update($request->all());
        $editorFee->load('artikel');
        return $this->successResponse($editorFee, 'Data honor editor berhasil diperbarui.');
    }

    /**
     * Menghapus data Honor Editor.
     */
    public function destroy(EditorFee $editorFee)
    {
        $editorFee->delete();
        return $this->successResponse(null, 'Data honor editor berhasil dihapus.');
    }
}
