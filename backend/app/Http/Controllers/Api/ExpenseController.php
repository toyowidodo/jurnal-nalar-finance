<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    use ApiResponse;

    /**
     * Menampilkan daftar semua Pengeluaran.
     */
    public function index()
    {
        $expenses = Expense::latest()->get();
        return $this->successResponse($expenses, 'Data pengeluaran berhasil diambil.');
    }

    /**
     * Menyimpan data Pengeluaran baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'tanggal'   => 'required|date',
            'deskripsi' => 'required|string|max:255',
            'nominal'   => 'required|numeric|min:0',
            'kategori'  => 'nullable|string|max:100',
        ]);

        $expense = Expense::create($request->all());
        return $this->successResponse($expense, 'Data pengeluaran berhasil ditambahkan.', 201);
    }

    /**
     * Menampilkan satu data Pengeluaran.
     */
    public function show(Expense $expense)
    {
        return $this->successResponse($expense, 'Detail pengeluaran berhasil diambil.');
    }

    /**
     * Memperbarui data Pengeluaran.
     */
    public function update(Request $request, Expense $expense)
    {
        $request->validate([
            'tanggal'   => 'required|date',
            'deskripsi' => 'required|string|max:255',
            'nominal'   => 'required|numeric|min:0',
            'kategori'  => 'nullable|string|max:100',
        ]);

        $expense->update($request->all());
        return $this->successResponse($expense, 'Data pengeluaran berhasil diperbarui.');
    }

    /**
     * Menghapus data Pengeluaran.
     */
    public function destroy(Expense $expense)
    {
        $expense->delete();
        return $this->successResponse(null, 'Data pengeluaran berhasil dihapus.');
    }
}
