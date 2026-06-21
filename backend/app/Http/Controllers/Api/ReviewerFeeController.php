<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ReviewerFee;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ReviewerFeeController extends Controller
{
    use ApiResponse;

    /**
     * Menampilkan daftar semua Honor Reviewer.
     */
    public function index()
    {
        $fees = ReviewerFee::with('artikel')->latest()->get();
        return $this->successResponse($fees, 'Data honor reviewer berhasil diambil.');
    }

    /**
     * Menyimpan data Honor Reviewer baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama_reviewer'    => 'required|string|max:255',
            'artikel_id'       => 'nullable|exists:artikels,id',
            'nominal'          => 'required|numeric|min:0',
            'status_pembayaran'=> 'required|in:belum_bayar,lunas',
        ]);

        $fee = ReviewerFee::create($request->all());
        $fee->load('artikel');
        return $this->successResponse($fee, 'Data honor reviewer berhasil ditambahkan.', 201);
    }

    /**
     * Menampilkan satu data Honor Reviewer.
     */
    public function show(ReviewerFee $reviewerFee)
    {
        $reviewerFee->load('artikel');
        return $this->successResponse($reviewerFee, 'Detail honor reviewer berhasil diambil.');
    }

    /**
     * Memperbarui data Honor Reviewer.
     */
    public function update(Request $request, ReviewerFee $reviewerFee)
    {
        $request->validate([
            'nama_reviewer'    => 'required|string|max:255',
            'artikel_id'       => 'nullable|exists:artikels,id',
            'nominal'          => 'required|numeric|min:0',
            'status_pembayaran'=> 'required|in:belum_bayar,lunas',
        ]);

        $reviewerFee->update($request->all());
        $reviewerFee->load('artikel');
        return $this->successResponse($reviewerFee, 'Data honor reviewer berhasil diperbarui.');
    }

    /**
     * Menghapus data Honor Reviewer.
     */
    public function destroy(ReviewerFee $reviewerFee)
    {
        $reviewerFee->delete();
        return $this->successResponse(null, 'Data honor reviewer berhasil dihapus.');
    }
}
