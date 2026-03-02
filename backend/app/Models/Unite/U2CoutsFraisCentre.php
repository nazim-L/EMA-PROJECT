<?php

namespace App\Models\Unite;

class U2CoutsFraisCentre extends U2BaseModel
{
    protected $table = 'u2_couts_frais_centres';

    protected $fillable = [
        'unite_id',
        'centre_id',
        'month',
        'year',
        'source_id',
        'frais_personnel_cadre',
        'frais_personnel_maitrise',
        'frais_personnel_execution',
        'achats_materiels_materiaux',
        'achats_pdr',
        'achats_outillages',
        'prestations_exterieures',
        'carburants_lubrifiants',
        'epi',
        'location_sous_traitance',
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
        'achats_materiels_materiaux' => 'float',
        'achats_pdr' => 'float',
        'achats_outillages' => 'float',
        'prestations_exterieures' => 'float',
        'carburants_lubrifiants' => 'float',
        'epi' => 'float',
        'location_sous_traitance' => 'float',
        'quincaillerie' => 'float',
        'total_general_da' => 'float'
    ];

    public function centre()
    {
        return $this->belongsTo(\App\Models\Centre::class, 'centre_id');
    }
}
