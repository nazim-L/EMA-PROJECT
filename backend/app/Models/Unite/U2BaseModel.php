<?php

namespace App\Models\Unite;

use Illuminate\Database\Eloquent\Model;
use App\Models\Unite;
use App\Models\User;

abstract class U2BaseModel extends Model
{
    use \App\Traits\HasU2Locking;

    protected $guarded = ['id'];

    public function unite()
    {
        return $this->belongsTo(Unite::class);
    }

    public function validator()
    {
        return $this->belongsTo(User::class, 'validated_by');
    }

    public function centre()
    {
        return $this->belongsTo(\App\Models\Centre::class);
    }

    public function commune()
    {
        return $this->belongsTo(\App\Models\Commune::class);
    }

    /**
     * Scope for status filtering
     */
    public function scopeStatus($query, $status)
    {
        return $query->where('status', $status);
    }

    /**
     * Authorization check (simplified)
     */
    public function canBeModified()
    {
        return in_array($this->status, ['draft', 'submitted', 'rejected']);
    }
}
