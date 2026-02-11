<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class SrCost extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public function sr()
    {
        return $this->belongsTo(Sr::class);
    }

    /**
     * Virtual attribute: Total Cost in DA
     */
    protected $appends = ['total_cost'];

    public function getTotalCostAttribute()
    {
        return $this->cost_energy_da + $this->cost_maintenance_da + $this->cost_other_da;
    }
}
