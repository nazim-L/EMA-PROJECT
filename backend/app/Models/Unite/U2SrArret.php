<?php

namespace App\Models\Unite;

class U2SrArret extends U2BaseModel
{
    protected $table = 'u2_sr_arrets';

    protected $casts = [
        'date_arret'                 => 'date',
        'date_previsionnelle_remise' => 'date',
    ];

    public function statique()
    {
        return $this->belongsTo(U2SrStatique::class, 'u2_sr_statique_id');
    }
}
