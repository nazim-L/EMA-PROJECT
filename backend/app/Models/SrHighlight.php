<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SrHighlight extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    protected $casts = [
        'transferred_srs' => 'array',
        'declassed_srs' => 'array',
        'relocated_srs' => 'array',
        'rehabilitation_data' => 'array',
        'submitted_at' => 'datetime',
    ];

    public function centreSr()
    {
        return $this->belongsTo(CentreSr::class);
    }
}
