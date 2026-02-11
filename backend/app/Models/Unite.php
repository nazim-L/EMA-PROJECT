<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Unite extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public function zone()
    {
        return $this->belongsTo(Zone::class);
    }

    public function centres()
    {
        return $this->hasMany(Centre::class);
    }

    public function centreSrs()
    {
        return $this->hasMany(CentreSr::class);
    }
}
