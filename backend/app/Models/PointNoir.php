<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PointNoir extends Model
{
    use HasFactory;

    protected $guarded = ['id'];
    protected $casts = [
        'date_debut' => 'date',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    public function centre()
    {
        return $this->belongsTo(Centre::class);
    }

    public function commune()
    {
        return $this->belongsTo(Commune::class);
    }
}
