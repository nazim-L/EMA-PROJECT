<?php

namespace App\Models\Unite;

class U2SrDiagnostic extends U2BaseModel
{
    protected $table = 'u2_sr_diagnostics';

    // Inherits $guarded = ['id'] from U2BaseModel — all other fields are mass-assignable.
    // Explicitly listing the allowed columns for clarity:
    protected $fillable = [
        'unite_id',
        'u2_sr_statique_id',
        'nom_sr',
        'commune',
        'adresse',
        'ouvrage',
        'equipement',
        'quantite',
        'caracteristiques_marque',
        'etat_detaille',
        'status',
        'created_by',
    ];

    protected $casts = [
        'quantite' => 'integer',
    ];

    public function srStatique()
    {
        return $this->belongsTo(U2SrStatique::class, 'u2_sr_statique_id');
    }
}
