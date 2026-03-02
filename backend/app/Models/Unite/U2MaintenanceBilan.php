<?php

namespace App\Models\Unite;

class U2MaintenanceBilan extends U2BaseModel
{
    protected $table = 'u2_maintenance_bilan';

    protected $fillable = [
        'unite_id',
        'step_sr_name',
        'ouvrage',
        'lieu_intervention',
        'designation_operation',
        'nature_intervention',
        'causes',
        'couts_directs_da',
        'observations',
        'month',
        'year',
        'status',
        'validated_by'
    ];

    protected $casts = [
        'couts_directs_da' => 'float',
        'month' => 'integer',
        'year' => 'integer'
    ];
}
