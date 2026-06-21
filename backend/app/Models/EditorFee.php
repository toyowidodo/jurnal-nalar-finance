<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EditorFee extends Model
{
    protected $fillable = ['nama_editor', 'artikel_id', 'nominal', 'status_pembayaran'];

    public function artikel()
    {
        return $this->belongsTo(Artikel::class);
    }
}
