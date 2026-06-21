<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\JurnalController;
use App\Http\Controllers\Api\AuthorController;
use App\Http\Controllers\Api\ArtikelController;
use App\Http\Controllers\Api\ApcPaymentController;
use App\Http\Controllers\Api\IncomeController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\EditorFeeController;
use App\Http\Controllers\Api\ReviewerFeeController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// ===== Rute Publik =====
Route::post('/login', [AuthController::class, 'login']);

// ===== Rute Terproteksi (membutuhkan login) =====
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);
    Route::put('/update-profile', [AuthController::class, 'updateProfile']);

    // Master Data
    Route::apiResource('jurnals',      JurnalController::class);
    Route::apiResource('authors',      AuthorController::class);
    Route::apiResource('artikels',     ArtikelController::class);

    // Keuangan
    Route::apiResource('apc-payments', ApcPaymentController::class);
    Route::apiResource('incomes',      IncomeController::class);
    Route::apiResource('expenses',     ExpenseController::class);
    Route::apiResource('editor-fees',  EditorFeeController::class);
    Route::apiResource('reviewer-fees', ReviewerFeeController::class);

    // Statistik Dashboard
    Route::get('/dashboard/stats', function (Request $request) {
        $totalPemasukan   = \App\Models\Income::sum('nominal')
                         + \App\Models\ApcPayment::where('status', 'lunas')->sum('nominal');

        $totalPengeluaran = \App\Models\Expense::sum('nominal')
                         + \App\Models\EditorFee::where('status_pembayaran', 'lunas')->sum('nominal')
                         + \App\Models\ReviewerFee::where('status_pembayaran', 'lunas')->sum('nominal');

        return response()->json([
            'success' => true,
            'data'    => [
                'total_pemasukan'   => $totalPemasukan,
                'total_pengeluaran' => $totalPengeluaran,
                'total_saldo'       => $totalPemasukan - $totalPengeluaran,
                'total_jurnal'      => \App\Models\Jurnal::where('is_active', true)->count(),
                'total_artikel'     => \App\Models\Artikel::count(),
                'total_author'      => \App\Models\Author::count(),
                'tagihan_belum_lunas' => \App\Models\ApcPayment::where('status', '!=', 'lunas')->count(),
            ],
        ]);
    });

    // Data Chart Bulanan (6 bulan terakhir)
    Route::get('/dashboard/chart', function (Request $request) {
        $months = collect();
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $year  = $date->year;
            $month = $date->month;
            $label = $date->translatedFormat('M Y');

            $pemasukan = \App\Models\Income::whereYear('tanggal', $year)
                            ->whereMonth('tanggal', $month)->sum('nominal')
                       + \App\Models\ApcPayment::where('status', 'lunas')
                            ->whereYear('tanggal', $year)
                            ->whereMonth('tanggal', $month)->sum('nominal');

            $pengeluaran = \App\Models\Expense::whereYear('tanggal', $year)
                              ->whereMonth('tanggal', $month)->sum('nominal')
                         + \App\Models\EditorFee::where('status_pembayaran', 'lunas')
                              ->whereYear('created_at', $year)
                              ->whereMonth('created_at', $month)->sum('nominal')
                         + \App\Models\ReviewerFee::where('status_pembayaran', 'lunas')
                              ->whereYear('created_at', $year)
                              ->whereMonth('created_at', $month)->sum('nominal');

            $months->push([
                'bulan'       => $label,
                'pemasukan'   => (int) $pemasukan,
                'pengeluaran' => (int) $pengeluaran,
            ]);
        }

        return response()->json(['success' => true, 'data' => $months]);
    });

    // ===== Rute Super Admin =====
    Route::middleware('role:super_admin')->group(function () {
        Route::apiResource('users', \App\Http\Controllers\Api\UserController::class);
    });
});
