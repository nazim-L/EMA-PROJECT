<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Auth\Access\AuthorizationException;
use LogicException;
use App\Models\User;

/**
 * Service to manage the validation lifecycle of Level 2 (u2_*) records.
 */
class U2ValidationService
{
    protected \App\Services\U2SignatureService $signatureService;

    public function __construct(\App\Services\U2SignatureService $signatureService)
    {
        $this->signatureService = $signatureService;
    }

    /**
     * Submit a record for validation.
     * Transition: draft -> submitted
     *
     * @param Model $record
     * @return Model
     * @throws LogicException
     */
    public function submit(Model $record): Model
    {
        $this->ensureNotSigned($record);

        if ($record->status !== 'draft') {
            throw new LogicException("Only records with status 'draft' can be submitted.");
        }

        $record->update(['status' => 'submitted']);
        return $record;
    }

    /**
     * Validate a record.
     * Transition: submitted -> validated
     *
     * @param Model $record
     * @param User $validator
     * @return Model
     * @throws LogicException
     * @throws AuthorizationException
     */
    public function validate(Model $record, User $validator): Model
    {
        $this->checkValidatorRole($validator);
        $this->ensureNotSigned($record);

        if ($record->status !== 'submitted') {
            throw new LogicException("Only records with status 'submitted' can be validated.");
        }

        $record->update([
            'status' => 'validated',
            'validated_by' => $validator->id,
            'validated_at' => now(),
            'rejection_reason' => null,
        ]);

        return $record;
    }

    /**
     * Reject a record.
     * Transition: submitted -> rejected
     *
     * @param Model $record
     * @param User $validator
     * @param string $reason
     * @return Model
     * @throws LogicException
     * @throws AuthorizationException
     */
    public function reject(Model $record, User $validator, string $reason): Model
    {
        $this->checkValidatorRole($validator);
        $this->ensureNotSigned($record);

        if ($record->status !== 'submitted') {
            throw new LogicException("Only records with status 'submitted' can be rejected.");
        }

        $record->update([
            'status' => 'rejected',
            'rejection_reason' => $reason,
            'validated_by' => null,
            'validated_at' => null,
        ]);

        return $record;
    }

    /**
     * Sign a record permanently.
     * Transition: validated -> signed
     *
     * @param Model $record
     * @param User $validator
     * @return Model
     * @throws LogicException
     * @throws AuthorizationException
     */
    public function sign(Model $record, User $validator): Model
    {
        $this->checkValidatorRole($validator);

        if ($record->status !== 'validated') {
            throw new LogicException("Only records with status 'validated' can be signed.");
        }

        $validatedAt = now();
        $token = $this->signatureService->generateSignatureToken($record, $validatedAt);

        $record->update([
            'status' => 'signed',
            'signature_token' => $token,
            'validated_by' => $validator->id,
            'validated_at' => $validatedAt,
        ]);

        return $record;
    }

    /**
     * Ensure the record is not already signed (Read-Only check).
     *
     * @param Model $record
     * @throws LogicException
     */
    protected function ensureNotSigned(Model $record): void
    {
        if ($record->status === 'signed') {
            throw new LogicException("The record is signed and read-only.");
        }
    }

    /**
     * Check if the user has the required validator role.
     *
     * @param User $user
     * @throws AuthorizationException
     */
    protected function checkValidatorRole(User $user): void
    {
        // Assuming the User model has a hasRole method or similar logic
        if (method_exists($user, 'hasRole')) {
            if (!$user->hasRole('unite_validator')) {
                throw new AuthorizationException("User must have the 'unite_validator' role to perform this action.");
            }
        }
    }
}
