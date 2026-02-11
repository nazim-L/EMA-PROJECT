<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class WeeklyCurative extends Model
{
    use HasFactory;

    protected $table = 'weekly_curative';
    protected $guarded = ['id'];
    protected $casts = [
        'moyens_materiels' => 'array',
    ];

    public function weekly()
    {
        return $this->belongsTo(CentreWeekly::class, 'weekly_id');
    }
}
