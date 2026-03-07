<?php

namespace App\Models\Unite;

class U2SrHighlight extends U2BaseModel
{
    protected $table = 'u2_sr_highlights';

    protected $casts = [
        'sr_transferees'     => 'array',
        'sr_declassees'      => 'array',
        'sr_delocalisees'    => 'array',
        'rehabilitation_data' => 'array',
        'date'               => 'date',
    ];
}
