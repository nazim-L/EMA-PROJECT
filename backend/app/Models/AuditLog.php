<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Builder;

/**
 * AuditLog Model
 * 
 * Tracks all critical changes in the system for compliance and security.
 * This model is append-only (no updates or deletes).
 * 
 * @property int $id
 * @property int $user_id
 * @property int $centre_id
 * @property string $model
 * @property int $model_id
 * @property string $action
 * @property array|null $old_values
 * @property array|null $new_values
 * @property string|null $ip_address
 * @property string|null $user_agent
 * @property \Carbon\Carbon $created_at
 */
class AuditLog extends Model
{
    /**
     * Indicates if the model should be timestamped.
     * We only need created_at, not updated_at.
     */
    const UPDATED_AT = null;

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
        'old_values' => 'array',
        'new_values' => 'array',
        'created_at' => 'datetime',
    ];

    /**
     * Get the user who performed the action.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the centre associated with this log.
     */
    public function centre(): BelongsTo
    {
        return $this->belongsTo(Centre::class);
    }

    /**
     * Scope a query to only include logs for a specific centre.
     *
     * @param Builder $query
     * @param int $centreId
     * @return Builder
     */
    public function scopeForCentre(Builder $query, int $centreId): Builder
    {
        return $query->where('centre_id', $centreId);
    }

    /**
     * Scope a query to only include logs for a specific model.
     *
     * @param Builder $query
     * @param string $model
     * @param int|null $modelId
     * @return Builder
     */
    public function scopeForModel(Builder $query, string $model, ?int $modelId = null): Builder
    {
        $query->where('model', $model);
        
        if (!is_null($modelId)) {
            $query->where('model_id', $modelId);
        }
        
        return $query;
    }

    /**
     * Scope a query to only include logs for a specific action.
     *
     * @param Builder $query
     * @param string $action
     * @return Builder
     */
    public function scopeForAction(Builder $query, string $action): Builder
    {
        return $query->where('action', $action);
    }

    /**
     * Scope a query to only include logs within a date range.
     *
     * @param Builder $query
     * @param string $startDate
     * @param string $endDate
     * @return Builder
     */
    public function scopeDateRange(Builder $query, string $startDate, string $endDate): Builder
    {
        return $query->whereBetween('created_at', [$startDate, $endDate]);
    }

    /**
     * Get a human-readable description of the action.
     *
     * @return string
     */
    public function getActionDescriptionAttribute(): string
    {
        $modelName = class_basename($this->model);
        
        return match($this->action) {
            'create' => "Création de {$modelName}",
            'update' => "Modification de {$modelName}",
            'delete' => "Suppression de {$modelName}",
            'submit' => "Soumission de {$modelName}",
            'validate' => "Validation de {$modelName}",
            default => "Action sur {$modelName}",
        };
    }
}
