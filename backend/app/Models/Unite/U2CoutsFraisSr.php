<?php

namespace App\Models\Unite;

class U2CoutsFraisSr extends U2BaseModel
{
    protected $table = 'u2_couts_frais_sr';

    protected $fillable = [
        'unite_id',
        'centre_id',
        'sr_name',
        'source_id',
        'month',
        'year',
        'frais_personnel_cadre',
        'frais_personnel_maitrise',
        'frais_personnel_execution',
        'frais_energie',
        'achats_pdr',
        'achats_petit_equipement',
        'achats_materiels_outillages',
        'prestations_exterieures',
        'carburants_lubrifiants',
        'epi',
        'quincaillerie',
        'total_general_da',
        'status',
        'validated_by'
    ];

    protected $casts = [
        'month' => 'integer',
        'year' => 'integer',
        'frais_personnel_cadre' => 'float',
        'frais_personnel_maitrise' => 'float',
        'frais_personnel_execution' => 'float',
        'frais_energie' => 'float',
        'achats_pdr' => 'float',
        'achats_petit_equipement' => 'float',
        'achats_materiels_outillages' => 'float',
        'prestations_exterieures' => 'float',
        'carburants_lubrifiants' => 'float',
        'epi' => 'float',
        'quincaillerie' => 'float',
        'total_general_da' => 'float'
    ];

    public function centre()
    {
        return $this->belongsTo(\App\Models\Centre::class, 'centre_id');
    }
}

