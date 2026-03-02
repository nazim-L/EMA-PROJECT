<?php

namespace App\Models\Unite;

class U2CoutsFraisStep extends U2BaseModel
{
    protected $table = 'u2_couts_frais_step';

    protected $fillable = [
        'unite_id',
        'step_name',
        'step_code',
        'month',
        'year',
        'status',
        'validated_by',
        
        // Personnel
        'cadre_da',
        'maitrise_da',
        'execution_da',
        
        // Energie
        'energie_facture_da',

        // Maintenance
        'pieces_rechanges_da',
        'petit_equipement_da',
        'materiel_outillage_da',
        'prestations_exterieures_da',

        // Chimique
        'produits_chimiques_da',
        'reactifs_labo_da',

        // Autres
        'carburants_lubrifiants_da',
        'epi_da',
        'quincaillerie_da',
        
        // Note: total_da is a virtual column in the DB, so it doesn't need to be in fillable.
    ];
}
