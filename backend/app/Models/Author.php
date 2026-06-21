<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Author extends Model
{
    protected $fillable = ['nama', 'email', 'no_hp', 'institusi'];

    public function artikels()
    {
        return $this->hasMany(Artikel::class);
    }
}
