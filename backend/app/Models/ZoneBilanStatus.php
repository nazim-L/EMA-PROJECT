<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ZoneBilanStatus extends Model
{
    use HasFactory;

    protected $table = 'zone_bilan_status';

    protected $fillable = [
        'zone_id',
        'month',
        'year',
        'status',
        'submitted_by',
        'submitted_at',
        'locked_at'
    ];

    protected $casts = [
        'month' => 'integer',
        'year' => 'integer',
        'submitted_at' => 'datetime',
        'locked_at' => 'datetime',
    ];

    /**
     * Get the zone that owns the bilan status.
     */
    public function zone(): BelongsTo
    {
        return $this->belongsTo(Zone::class);
    }

    /**
     * Get the user who submitted the bilan to DG.
     */
    public function submitter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'submitted_by');
    }
}
