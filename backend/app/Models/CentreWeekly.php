<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class CentreWeekly extends Model
{
    use HasFactory;

    protected $table = 'centre_weekly';
    protected $guarded = ['id'];

    public function centre()
    {
        return $this->belongsTo(Centre::class);
    }

    public function preventive()
    {
        return $this->hasOne(WeeklyPreventive::class, 'weekly_id');
    }

    public function curative()
    {
        return $this->hasOne(WeeklyCurative::class, 'weekly_id');
    }
}
