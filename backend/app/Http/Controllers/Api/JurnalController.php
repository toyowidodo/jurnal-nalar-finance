<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Jurnal;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class JurnalController extends Controller
{
    use ApiResponse;

    /**
     * Menampilkan daftar semua Jurnal.
     */
    public function index()
    {
        $jurnals = Jurnal::latest()->get();
        return $this->successResponse($jurnals, 'Data jurnal berhasil diambil.');
    }

    /**
     * Menyimpan data Jurnal baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama' => 'required|string|max:255',
            'issn' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'is_active' => 'boolean'
        ]);

        $jurnal = Jurnal::create($request->all());

        return $this->successResponse($jurnal, 'Data jurnal berhasil ditambahkan.', 201);
    }

    /**
     * Menampilkan satu data Jurnal spesifik.
     */
    public function show(Jurnal $jurnal)
    {
        return $this->successResponse($jurnal, 'Detail jurnal berhasil diambil.');
    }

    /**
     * Memperbarui data Jurnal.
     */
    public function update(Request $request, Jurnal $jurnal)
    {
        $request->validate([
            'nama' => 'required|string|max:255',
            'issn' => 'nullable|string|max:50',
            'website' => 'nullable|url|max:255',
            'is_active' => 'boolean'
        ]);

        $jurnal->update($request->all());

        return $this->successResponse($jurnal, 'Data jurnal berhasil diperbarui.');
    }

    /**
     * Menghapus data Jurnal.
     */
    public function destroy(Jurnal $jurnal)
    {
        $jurnal->delete();
        return $this->successResponse(null, 'Data jurnal berhasil dihapus.');
    }
}
