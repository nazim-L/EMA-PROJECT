<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Request;

/**
 * AuditLogService
 * 
 * Provides centralized audit logging for critical system changes.
 * Tracks who did what, when, and what changed.
 * 
 * Audited Entities:
 * - CentreCommuneStatic (create, update)
 * - CentreCommuneDaily (submit)
 * - CentreWeekly (submit)
 * - PointNoir (create, update, delete)
 */
class AuditLogService
{
    /**
     * Log a create action.
     * 
     * @param Model $model
     * @param User $user
     * @return AuditLog
     */
    public function logCreate(Model $model, User $user): AuditLog
    {
        return $this->createLog(
            model: $model,
            user: $user,
            action: 'create',
            oldValues: null,
            newValues: $model->getAttributes()
        );
    }

    /**
     * Log an update action.
     * 
     * @param Model $model
     * @param array $changes Array of changed attributes ['field' => ['old' => ..., 'new' => ...]]
     * @param User $user
     * @return AuditLog
     */
    public function logUpdate(Model $model, array $changes, User $user): AuditLog
    {
        $oldValues = [];
        $newValues = [];
        
        foreach ($changes as $field => $change) {
            $oldValues[$field] = $change['old'] ?? null;
            $newValues[$field] = $change['new'] ?? null;
        }
        
        return $this->createLog(
            model: $model,
            user: $user,
            action: 'update',
            oldValues: $oldValues,
            newValues: $newValues
        );
    }

    /**
     * Log a delete action.
     * 
     * @param Model $model
     * @param User $user
     * @return AuditLog
     */
    public function logDelete(Model $model, User $user): AuditLog
    {
        return $this->createLog(
            model: $model,
            user: $user,
            action: 'delete',
            oldValues: $model->getAttributes(),
            newValues: null
        );
    }

    /**
     * Log a submit action (for reports).
     * 
     * @param Model $model
     * @param User $user
     * @return AuditLog
     */
    public function logSubmit(Model $model, User $user): AuditLog
    {
        return $this->createLog(
            model: $model,
            user: $user,
            action: 'submit',
            oldValues: null,
            newValues: [
                'submitted_by' => $user->id,
                'submitted_at' => now()->toIso8601String(),
                'signature_hash' => $model->signature_hash ?? null,
            ]
        );
    }

    /**
     * Log a validate action.
     * 
     * @param Model $model
     * @param User $user
     * @return AuditLog
     */
    public function logValidate(Model $model, User $user): AuditLog
    {
        return $this->createLog(
            model: $model,
            user: $user,
            action: 'validate',
            oldValues: null,
            newValues: [
                'validated_by' => $user->id,
                'validated_at' => now()->toIso8601String(),
            ]
        );
    }

    /**
     * Create an audit log entry.
     * 
     * @param Model $model
     * @param User $user
     * @param string $action
     * @param array|null $oldValues
     * @param array|null $newValues
     * @return AuditLog
     */
    private function createLog(
        Model $model,
        User $user,
        string $action,
        ?array $oldValues,
        ?array $newValues
    ): AuditLog {
        // Get centre_id from the model
        $centreId = $this->extractCentreId($model);
        
        return AuditLog::create([
            'user_id' => $user->id,
            'centre_id' => $centreId,
            'model' => get_class($model),
            'model_id' => $model->id,
            'action' => $action,
            'old_values' => $oldValues,
            'new_values' => $newValues,
            'ip_address' => Request::ip(),
            'user_agent' => Request::userAgent(),
        ]);
    }

    /**
     * Extract centre_id from a model.
     * 
     * @param Model $model
     * @return int
     * @throws \Exception
     */
    private function extractCentreId(Model $model): int
    {
        // Try direct attribute
        if (isset($model->centre_id)) {
            return $model->centre_id;
        }
        
        // Try relationship
        if (method_exists($model, 'centre') && $model->centre) {
            return $model->centre->id;
        }
        
        // For CentreWeekly, it has centre_id directly
        if (property_exists($model, 'centre_id')) {
            return $model->centre_id;
        }
        
        throw new \Exception('Unable to extract centre_id from model: ' . get_class($model));
    }

    /**
     * Get audit logs for a specific centre.
     * 
     * @param int $centreId
     * @param int $limit
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getLogsForCentre(int $centreId, int $limit = 50)
    {
        return AuditLog::with(['user', 'centre'])
            ->forCentre($centreId)
            ->orderBy('created_at', 'desc')
            ->limit($limit)
            ->get();
    }

    /**
     * Get audit logs for a specific model instance.
     * 
     * @param Model $model
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getLogsForModel(Model $model)
    {
        return AuditLog::with(['user', 'centre'])
            ->forModel(get_class($model), $model->id)
            ->orderBy('created_at', 'desc')
            ->get();
    }

    /**
     * Check if a model should be audited.
     * 
     * @param Model $model
     * @return bool
     */
    public function shouldAudit(Model $model): bool
    {
        $auditableModels = [
            \App\Models\CentreCommuneStatics::class,
            \App\Models\CentreCommuneDaily::class,
            \App\Models\CentreWeekly::class,
            \App\Models\PointNoir::class,
        ];
        
        return in_array(get_class($model), $auditableModels);
    }
}
