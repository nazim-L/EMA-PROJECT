<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CentreSr extends Model
{
    use HasFactory;

    protected $table = 'centre_sr';

    protected $guarded = ['id'];

    public function unite()
    {
        return $this->belongsTo(Unite::class);
    }

    public function srs()
    {
        return $this->hasMany(Sr::class);
    }

    public function highlights()
    {
        return $this->hasMany(SrHighlight::class);
    }
}
