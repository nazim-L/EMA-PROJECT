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
        'date_reference',
        'source_id',
        'source_level',
        'source_table',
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
        'date_reference' => 'date',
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

    /**
     * Get the Centre associated with these costs
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function centre()
    {
        return $this->belongsTo(\App\Models\Centre::class, 'centre_id');
    }

    /**
     * Boot function for the model
     * Automatically calculates total_general_da before saving
     */
    protected static function boot()
    {
        parent::boot();

        static::saving(function ($model) {
            $personnel = ($model->frais_personnel_cadre ?? 0) + ($model->frais_personnel_maitrise ?? 0) + ($model->frais_personnel_execution ?? 0);
            $maintenance = ($model->achats_materiels_materiaux ?? 0) + ($model->achats_pdr ?? 0) + ($model->achats_outillages ?? 0) + ($model->prestations_exterieures ?? 0);
            $autres = ($model->carburants_lubrifiants ?? 0) + ($model->epi ?? 0) + ($model->location_sous_traitance ?? 0) + ($model->quincaillerie ?? 0);

            $model->total_general_da = $personnel + $maintenance + $autres;
        });
    }
}
