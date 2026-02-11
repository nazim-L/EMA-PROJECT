<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DailyInterventions extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public function daily()
    {
        return $this->belongsTo(CentreCommuneDaily::class, 'daily_id');
    }
}
