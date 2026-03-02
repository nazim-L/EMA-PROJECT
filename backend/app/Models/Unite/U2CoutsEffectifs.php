<?php

namespace App\Models\Unite;

class U2CoutsEffectifs extends U2BaseModel
{
    protected $table = 'u2_couts_effectifs';

    protected $fillable = [
        'unite_id',
        'type',
        'month',
        'year',
        'status',
        'validated_by',

        // Siège
        'siege_cadre',
        'siege_maitrise',
        'siege_execution',

        // STEP
        'step_cadre',
        'step_maitrise',
        'step_execution',

        // Centres
        'centres_cadre',
        'centres_maitrise',
        'centres_execution',

        // SR
        'sr_cadre',
        'sr_maitrise',
        'sr_execution',
    ];

    protected $casts = [
        'month' => 'integer',
        'year' => 'integer',
        'siege_cadre' => 'integer',
        'siege_maitrise' => 'integer',
        'siege_execution' => 'integer',
        'step_cadre' => 'integer',
        'step_maitrise' => 'integer',
        'step_execution' => 'integer',
        'centres_cadre' => 'integer',
        'centres_maitrise' => 'integer',
        'centres_execution' => 'integer',
        'sr_cadre' => 'integer',
        'sr_maitrise' => 'integer',
        'sr_execution' => 'integer',
    ];
}
