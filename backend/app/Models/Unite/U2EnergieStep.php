<?php

namespace App\Models\Unite;

class U2EnergieStep extends U2BaseModel
{
    protected $table = 'u2_energie_step';

    protected $fillable = [
        'unite_id',
        'station_epuration_name',
        'station_code',
        'pmd_kw',
        'energie_active_kwh',
        'energie_reactive_kvarh',
        'pma_kw',
        'rapport_q_p',
        'montant_facture_da',
        'taux_consommation_kwh_m3',
        'month',
        'year',
        'status',
        'validated_by'
    ];

    protected $casts = [
        'pmd_kw' => 'decimal:2',
        'energie_active_kwh' => 'decimal:2',
        'energie_reactive_kvarh' => 'decimal:2',
        'pma_kw' => 'decimal:2',
        'rapport_q_p' => 'decimal:3',
        'montant_facture_da' => 'decimal:2',
        'taux_consommation_kwh_m3' => 'decimal:3',
        'month' => 'integer',
        'year' => 'integer'
    ];
}
