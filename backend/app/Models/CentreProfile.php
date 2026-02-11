<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/**
 * CentreProfile Model
 * 
 * Manages onboarding state and localization data for centres.
 * This model maintains a 1:1 relationship with the Centre model.
 * 
 * @property int $id
 * @property int $centre_id
 * @property bool $onboarding_completed
 * @property \Carbon\Carbon|null $onboarding_completed_at
 * @property int|null $onboarding_completed_by
 * @property float|null $latitude
 * @property float|null $longitude
 * @property string|null $address
 * @property \Carbon\Carbon|null $localization_validated_at
 * @property \Carbon\Carbon $created_at
 * @property \Carbon\Carbon $updated_at
 */
class CentreProfile extends Model
{
    /**
     * The attributes that are not mass assignable.
     *
     * @var array
     */
    protected $guarded = ['id'];

    /**
     * The attributes that should be cast.
     *
     * @var array
     */
    protected $casts = [
        'onboarding_completed' => 'boolean',
        'onboarding_completed_at' => 'datetime',
        'localization_validated_at' => 'datetime',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    /**
     * Get the centre that owns this profile.
     */
    public function centre(): BelongsTo
    {
        return $this->belongsTo(Centre::class);
    }

    /**
     * Get the user who completed the onboarding.
     */
    public function completedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'onboarding_completed_by');
    }

    /**
     * Check if the centre has GPS localization data.
     *
     * @return bool
     */
    public function hasLocalization(): bool
    {
        return !is_null($this->latitude) && !is_null($this->longitude);
    }

    /**
     * Check if onboarding is complete.
     *
     * @return bool
     */
    public function isOnboardingComplete(): bool
    {
        return $this->onboarding_completed === true;
    }

    /**
     * Check if localization has been validated.
     *
     * @return bool
     */
    public function isLocalizationValidated(): bool
    {
        return !is_null($this->localization_validated_at);
    }

    /**
     * Get formatted coordinates string.
     *
     * @return string|null
     */
    public function getCoordinatesAttribute(): ?string
    {
        if ($this->hasLocalization()) {
            return sprintf('%s, %s', $this->latitude, $this->longitude);
        }
        
        return null;
    }
}
