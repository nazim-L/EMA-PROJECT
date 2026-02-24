<?php

namespace App\Services;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Hash;
use LogicException;
use App\Models\User;

class U2SignatureService
{
    /**
     * Set a digital signature on a validated record.
     * Transition: validated -> signed
     *
     * @param Model $record
     * @param User $signer
     * @return Model
     * @throws LogicException
     */
    public function sign(Model $record, User $signer): Model
    {
        // 1. Business Logic Trait Checks
        if ($record->status !== 'validated') {
            throw new LogicException("Only validated records can be signed. Current status: {$record->status}");
        }

        if ($record->status === 'signed') {
            throw new LogicException("This record is already signed and locked.");
        }

        // 2. Prepare timestamp
        $validatedAt = now();

        // 3. Generate SHA-256 Token
        $token = $this->generateToken($record, $validatedAt);

        // 4. Update Record
        $record->update([
            'status' => 'signed',
            'signature_token' => $token,
            'validated_by' => $signer->id,
            'validated_at' => $validatedAt,
        ]);

        return $record;
    }

    /**
     * Generate a deterministic cryptographic signature token.
     * Formula: SHA256(Table + ID + UniteID + Period + ValidatedAt)
     */
    public function generateToken(Model $record, $validatedAt): string
    {
        return $this->generateSignatureToken($record, $validatedAt);
    }

    /**
     * Core logic for signature token generation.
     */
    public function generateSignatureToken(Model $record, $validatedAt = null): string
    {
        $tableName = $record->getTable();
        $id = $record->id;
        $uniteId = $record->unite_id ?? '0';
        $validatedAt = $validatedAt ?? ($record->validated_at ?? now());

        // Determine period (month/year or week_number)
        $period = isset($record->week_number) 
            ? "W{$record->week_number}" 
            : "M" . ($record->month ?? '0') . "Y" . ($record->year ?? '0');

        // Format validated_at for consistency
        $timestamp = (string) $validatedAt;

        $payload = implode('|', [
            $tableName,
            $id,
            $uniteId,
            $period,
            $timestamp
        ]);

        return hash('sha256', $payload);
    }
}
