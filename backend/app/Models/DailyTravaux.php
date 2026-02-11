<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DailyTravaux extends Model
{
    use HasFactory;

    protected $table = 'daily_travaux';
    protected $guarded = ['id'];
    protected $casts = [
        'nature_prestation' => 'array',
    ];

    public function daily()
    {
        return $this->belongsTo(CentreCommuneDaily::class, 'daily_id');
    }
}
