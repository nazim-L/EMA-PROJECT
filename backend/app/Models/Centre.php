<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Centre extends Model
{
    use HasFactory;

    protected $guarded = ['id'];

    public function unite()
    {
        return $this->belongsTo(Unite::class);
    }

    public function communes()
    {
        return $this->hasMany(Commune::class);
    }

    /**
     * Get the profile for this centre.
     * Contains onboarding state and GPS localization.
     */
    public function profile()
    {
        return $this->hasOne(CentreProfile::class);
    }

    /**
     * Get audit logs for this centre.
     */
    public function auditLogs()
    {
        return $this->hasMany(AuditLog::class);
    }
}
