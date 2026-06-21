<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Jurnal extends Model
{
    protected $fillable = ['nama', 'issn', 'website', 'is_active'];

    public function artikels()
    {
        return $this->hasMany(Artikel::class);
    }
}
