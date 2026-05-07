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

    /**
     * Get the role associated with the user
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    // Hierarchy Scopes
    /**
     * Get the DG (Direction Générale) associated with the user
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function dg()
    {
        return $this->belongsTo(Dg::class);
    }

    /**
     * Get the Zone associated with the user
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function zone()
    {
        return $this->belongsTo(Zone::class);
    }

    /**
     * Get the Unit associated with the user
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function unite()
    {
        return $this->belongsTo(Unite::class);
    }

    /**
     * Get the Centre associated with the user
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function centre()
    {
        return $this->belongsTo(Centre::class);
    }

    /**
     * Get the Centre SR associated with the user
     * @return \Illuminate\Database\Eloquent\Relations\BelongsTo
     */
    public function centreSr()
    {
        return $this->belongsTo(CentreSr::class);
    }

    /**
     * Get the scopes (permissions/restrictions) for the user
     * @return \Illuminate\Database\Eloquent\Relations\HasMany
     */
    public function scopes()
    {
        return $this->hasMany(UserScope::class);
    }

    /**
     * Check if the user has a specific role by its slug
     * @param string $roleSlug The unique slug of the role
     * @return bool
     */
    public function hasRole(string $roleSlug): bool
    {
        return $this->role && $this->role->slug === $roleSlug;
    }

    /**
     * Check if the user has a specific permission via their assigned role
     * @param string $slug The unique slug of the permission
     * @return bool
     */
    public function hasPermission($slug)
    {
        return $this->role->permissions->contains('slug', $slug);
    }
}
