<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReviewerFee extends Model
{
    protected $fillable = ['nama_reviewer', 'artikel_id', 'nominal', 'status_pembayaran'];

    public function artikel()
    {
        return $this->belongsTo(Artikel::class);
    }
}
