<?php

namespace App\Models\Unite;

class U2WeeklyCurative extends U2BaseModel
{
    protected $table = 'u2_weekly_curative';

    protected $casts = [
        'moyens_materiels' => 'array',
    ];
}
