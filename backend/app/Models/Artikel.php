<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Artikel extends Model
{
    protected $fillable = ['judul', 'author_id', 'jurnal_id', 'status_review', 'status_pembayaran'];

    public function jurnal()
    {
        return $this->belongsTo(Jurnal::class);
    }

    public function author()
    {
        return $this->belongsTo(Author::class);
    }

    public function apcPayment()
    {
        return $this->hasOne(ApcPayment::class);
    }

    public function reviewerFees()
    {
        return $this->hasMany(ReviewerFee::class);
    }

    public function editorFees()
    {
        return $this->hasMany(EditorFee::class);
    }
}
