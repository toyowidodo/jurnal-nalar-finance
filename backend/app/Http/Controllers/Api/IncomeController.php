<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Income;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class IncomeController extends Controller
{
    use ApiResponse;

    /**
     * Menampilkan daftar semua Pemasukan.
     */
    public function index()
    {
        $incomes = Income::latest()->get();
        return $this->successResponse($incomes, 'Data pemasukan berhasil diambil.');
    }

    /**
     * Menyimpan data Pemasukan baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'tanggal'   => 'required|date',
            'deskripsi' => 'required|string|max:255',
            'nominal'   => 'required|numeric|min:0',
            'kategori'  => 'nullable|string|max:100',
        ]);

        $income = Income::create($request->all());
        return $this->successResponse($income, 'Data pemasukan berhasil ditambahkan.', 201);
    }

    /**
     * Menampilkan satu data Pemasukan.
     */
    public function show(Income $income)
    {
        return $this->successResponse($income, 'Detail pemasukan berhasil diambil.');
    }

    /**
     * Memperbarui data Pemasukan.
     */
    public function update(Request $request, Income $income)
    {
        $request->validate([
            'tanggal'   => 'required|date',
            'deskripsi' => 'required|string|max:255',
            'nominal'   => 'required|numeric|min:0',
            'kategori'  => 'nullable|string|max:100',
        ]);

        $income->update($request->all());
        return $this->successResponse($income, 'Data pemasukan berhasil diperbarui.');
    }

    /**
     * Menghapus data Pemasukan.
     */
    public function destroy(Income $income)
    {
        $income->delete();
        return $this->successResponse(null, 'Data pemasukan berhasil dihapus.');
    }
}
