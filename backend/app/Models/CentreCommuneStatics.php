<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CentreCommuneStatics extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public function centre()
    {
        return $this->belongsTo(Centre::class);
    }

    public function commune()
    {
        return $this->belongsTo(Commune::class);
    }
}
