<?php

namespace App\Models\Unite;

class U2WeeklyPreventive extends U2BaseModel
{
    protected $table = 'u2_weekly_preventive';

    protected $casts = [
        'moyens_materiels' => 'array',
    ];
}
