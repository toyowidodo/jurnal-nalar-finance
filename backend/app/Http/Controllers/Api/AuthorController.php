<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Author;
use App\Traits\ApiResponse;
use Illuminate\Http\Request;

class AuthorController extends Controller
{
    use ApiResponse;

    /**
     * Menampilkan daftar semua Author.
     */
    public function index()
    {
        $authors = Author::latest()->get();
        return $this->successResponse($authors, 'Data author berhasil diambil.');
    }

    /**
     * Menyimpan data Author baru.
     */
    public function store(Request $request)
    {
        $request->validate([
            'nama' => 'required|string|max:255',
            'email' => 'nullable|email|max:255|unique:authors,email',
            'no_hp' => 'nullable|string|max:20',
            'institusi' => 'nullable|string|max:255'
        ]);

        $author = Author::create($request->all());

        return $this->successResponse($author, 'Data author berhasil ditambahkan.', 201);
    }

    /**
     * Menampilkan satu data Author spesifik.
     */
    public function show(Author $author)
    {
        return $this->successResponse($author, 'Detail author berhasil diambil.');
    }

    /**
     * Memperbarui data Author.
     */
    public function update(Request $request, Author $author)
    {
        $request->validate([
            'nama' => 'required|string|max:255',
            'email' => 'nullable|email|max:255|unique:authors,email,' . $author->id,
            'no_hp' => 'nullable|string|max:20',
            'institusi' => 'nullable|string|max:255'
        ]);

        $author->update($request->all());

        return $this->successResponse($author, 'Data author berhasil diperbarui.');
    }

    /**
     * Menghapus data Author.
     */
    public function destroy(Author $author)
    {
        $author->delete();
        return $this->successResponse(null, 'Data author berhasil dihapus.');
    }
}
