<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $guarded = ['id'];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
        'is_active' => 'boolean',
    ];

    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    // Hierarchy Scopes
    public function dg()
    {
        return $this->belongsTo(Dg::class);
    }

    public function zone()
    {
        return $this->belongsTo(Zone::class);
    }

    public function unite()
    {
        return $this->belongsTo(Unite::class);
    }

    public function centre()
    {
        return $this->belongsTo(Centre::class);
    }

    public function centreSr()
    {
        return $this->belongsTo(CentreSr::class);
    }

    public function scopes()
    {
        return $this->hasMany(UserScope::class);
    }

    /**
     * Check if user has a specific role.
     */
    public function hasRole(string $roleSlug): bool
    {
        return $this->role && $this->role->slug === $roleSlug;
    }

    /**
     * Check if user has a specific permission via their role
     */
    public function hasPermission($slug)
    {
        return $this->role->permissions->contains('slug', $slug);
    }
}
