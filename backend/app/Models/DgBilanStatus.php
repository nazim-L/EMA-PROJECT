<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DgBilanStatus extends Model
{
    use HasFactory;

    protected $table = 'dg_bilan_status';

    protected $fillable = [
        'month',
        'year',
        'status',
        'validated_by',
        'validated_at',
        'locked_at'
    ];

    protected $casts = [
        'validated_at' => 'datetime',
        'locked_at' => 'datetime',
    ];

    public function validator()
    {
        return $this->belongsTo(User::class, 'validated_by');
    }
}
