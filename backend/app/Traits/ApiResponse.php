<?php

namespace App\Traits;

trait ApiResponse
{
    /**
     * Mengirim response sukses.
     *
     * @param mixed $data Data yang dikirim
     * @param string $message Pesan sukses
     * @param int $code HTTP status code
     */
    protected function successResponse(mixed $data = null, string $message = 'Berhasil', int $code = 200)
    {
        return response()->json([
            'success' => true,
            'message' => $message,
            'data'    => $data,
        ], $code);
    }

    /**
     * Mengirim response error.
     *
     * @param string $message Pesan error
     * @param int $code HTTP status code
     * @param mixed $errors Detail error (opsional)
     */
    protected function errorResponse(string $message = 'Gagal', int $code = 400, mixed $errors = null)
    {
        $response = [
            'success' => false,
            'message' => $message,
        ];

        if ($errors !== null) {
            $response['errors'] = $errors;
        }

        return response()->json($response, $code);
    }
}
