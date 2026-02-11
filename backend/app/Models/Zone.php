<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Zone extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public function dg()
    {
        return $this->belongsTo(Dg::class);
    }

    public function unites()
    {
        return $this->hasMany(Unite::class);
    }
}
