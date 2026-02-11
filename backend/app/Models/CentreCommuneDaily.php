<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CentreCommuneDaily extends Model
{
    use HasFactory;

    protected $table = 'centre_commune_daily';
    protected $guarded = ['id'];
    protected $casts = [
        'is_locked' => 'boolean',
        'date' => 'date',
    ];

    public function centre()
    {
        return $this->belongsTo(Centre::class);
    }

    public function commune()
    {
        return $this->belongsTo(Commune::class);
    }

    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function validator()
    {
        return $this->belongsTo(User::class, 'validated_by');
    }

    // Relations to details
    public function interventions()
    {
        return $this->hasOne(DailyInterventions::class, 'daily_id');
    }

    public function travaux()
    {
        return $this->hasOne(DailyTravaux::class, 'daily_id');
    }

    public function frais()
    {
        return $this->hasOne(DailyFrais::class, 'daily_id');
    }
}
