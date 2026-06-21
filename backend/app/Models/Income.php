<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Income extends Model
{
    protected $fillable = ['tanggal', 'deskripsi', 'nominal', 'kategori'];
}
