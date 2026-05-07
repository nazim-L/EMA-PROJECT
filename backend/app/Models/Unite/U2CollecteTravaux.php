<?php

namespace App\Models\Unite;

class U2CollecteTravaux extends U2BaseModel
{
    protected $table = 'u2_collecte_travaux';

    protected $casts = [
        'nature_prestation' => 'array',
    ];
}
