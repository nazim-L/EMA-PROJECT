<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sr extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public function centreSr()
    {
        return $this->belongsTo(CentreSr::class);
    }

    public function pumps()
    {
        return $this->hasMany(SrPump::class);
    }

    public function exploitations()
    {
        return $this->hasMany(SrExploitation::class);
    }

    public function costs()
    {
        return $this->hasMany(SrCost::class);
    }

    public function shutdowns()
    {
        return $this->hasMany(SrShutdown::class);
    }
}
