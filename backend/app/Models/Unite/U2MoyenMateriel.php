<?php

namespace App\Models\Unite;

class U2MoyenMateriel extends U2BaseModel
{
    protected $table = 'u2_moyens_materiels';

    protected $fillable = [
        'unite_id',
        'month',
        'year',
        'moyen_type',
        'centre_total',
        'centre_panne',
        'step_total',
        'step_panne',
        'sr_total',
        'sr_panne',
    ];

    protected $casts = [
        'centre_total' => 'integer',
        'centre_panne' => 'integer',
        'step_total' => 'integer',
        'step_panne' => 'integer',
        'sr_total' => 'integer',
        'sr_panne' => 'integer',
        'month' => 'integer',
        'year' => 'integer',
    ];
}
