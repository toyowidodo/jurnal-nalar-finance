<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApcPayment extends Model
{
    protected $fillable = ['no_invoice', 'artikel_id', 'author_id', 'nominal', 'tanggal', 'status', 'bukti_bayar'];

    public function artikel()
    {
        return $this->belongsTo(Artikel::class);
    }

    public function author()
    {
        return $this->belongsTo(Author::class);
    }
}
