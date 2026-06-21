<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ApcPayment;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class ApcPaymentController extends Controller
{
    use ApiResponse;

    /**
     * Menampilkan daftar tagihan APC.
     * Menggunakan eager loading untuk artikel dan author.
     */
    public function index()
    {
        $payments = ApcPayment::with(['artikel', 'author'])->latest()->get();
        return $this->successResponse($payments, 'Data tagihan APC berhasil diambil.');
    }

    /**
     * Menyimpan data tagihan APC baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'artikel_id' => 'required|exists:artikels,id',
            'author_id' => 'required|exists:authors,id',
            'nominal' => 'required|numeric|min:0',
            'tanggal' => 'nullable|date',
            'status' => 'required|string|in:belum_bayar,menunggu_verifikasi,lunas',
            'bukti_bayar' => 'nullable|string'
        ]);

        $data = $request->all();
        // Generate Invoice otomatis jika kosong
        if (empty($data['no_invoice'])) {
            $data['no_invoice'] = 'INV-APC-' . date('Ymd') . '-' . rand(1000, 9999);
        }

        $payment = ApcPayment::create($data);
        $payment->load(['artikel', 'author']);

        return $this->successResponse($payment, 'Tagihan APC berhasil dibuat.', 201);
    }

    /**
     * Menampilkan satu tagihan APC spesifik.
     */
    public function show(ApcPayment $apcPayment)
    {
        $apcPayment->load(['artikel', 'author']);
        return $this->successResponse($apcPayment, 'Detail tagihan APC berhasil diambil.');
    }

    /**
     * Memperbarui data tagihan APC.
     */
    public function update(Request $request, ApcPayment $apcPayment)
    {
        $request->validate([
            'artikel_id' => 'required|exists:artikels,id',
            'author_id' => 'required|exists:authors,id',
            'nominal' => 'required|numeric|min:0',
            'tanggal' => 'nullable|date',
            'status' => 'required|string|in:belum_bayar,menunggu_verifikasi,lunas',
            'bukti_bayar' => 'nullable|string'
        ]);

        $apcPayment->update($request->all());
        $apcPayment->load(['artikel', 'author']);

        return $this->successResponse($apcPayment, 'Data tagihan APC berhasil diperbarui.');
    }

    /**
     * Menghapus data tagihan APC.
     */
    public function destroy(ApcPayment $apcPayment)
    {
        $apcPayment->delete();
        return $this->successResponse(null, 'Tagihan APC berhasil dihapus.');
    }
}
