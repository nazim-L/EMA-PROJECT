<?php

namespace App\Traits;

use LogicException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

trait HasU2Locking
{
    /**
     * Boot the trait to attach locking logic via model events.
     */
    public static function bootHasU2Locking()
    {
        static::updating(function ($model) {
            if ($model->isSigned() && !$model->isDirty('status')) {
                throw new AccessDeniedHttpException("Cannot update a signed record. It is permanently locked.");
            }
            
            // Allow status transition TO signed (the sign process itself)
            if ($model->getOriginal('status') === 'signed') {
                throw new AccessDeniedHttpException("Cannot modify a signed record.");
            }
        });

        static::deleting(function ($model) {
            if ($model->isSigned()) {
                throw new AccessDeniedHttpException("Cannot delete a signed record. It is permanently locked.");
            }
        });
    }

    /**
     * Helper to check if record is signed.
     */
    public function isSigned(): bool
    {
        return $this->status === 'signed';
    }
}
