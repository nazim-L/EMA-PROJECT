<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

/**
 * DigitalSignatureService
 * 
 * Provides digital signature functionality for reports.
 * Once signed, reports become immutable and legally traceable.
 * 
 * Signature is generated using SHA-256 hash of:
 * - User ID
 * - Centre ID
 * - Report date/week
 * - Submission timestamp
 * - Application secret key
 */
class DigitalSignatureService
{
    /**
     * Generate a digital signature for a report.
     * 
     * @param Model $model
     * @param User $user
     * @param string $timestamp
     * @return string SHA-256 hash
     */
    public function generateSignature(Model $model, User $user, string $timestamp): string
    {
        // Extract date/week identifier
        $dateIdentifier = $this->extractDateIdentifier($model);
        
        // Build signature data string
        $data = sprintf(
            '%d|%d|%s|%s|%s',
            $user->id,
            $this->extractCentreId($model),
            $dateIdentifier,
            $timestamp,
            config('app.key') // Application secret for additional security
        );
        
        return hash('sha256', $data);
    }

    /**
     * Sign a report (mark as submitted and immutable).
     * 
     * @param Model $model
     * @param User $user
     * @return Model
     * @throws \Exception
     */
    public function signReport(Model $model, User $user): Model
    {
        // Check if already signed
        if ($this->isReportSigned($model)) {
            throw new \Exception('Ce rapport a déjà été soumis et ne peut plus être modifié.');
        }
        
        // Use a consistent, database-friendly timestamp to avoid microsecond or timezone mismatch
        $timestampStr = now()->toDateTimeString(); 
        
        // Generate signature
        $signature = $this->generateSignature($model, $user, $timestampStr);
        
        // Update model with signature data and the exact same timestamp
        $model->update([
            'submitted_by' => $user->id,
            'submitted_at' => $timestampStr,
            'signature_hash' => $signature,
        ]);
        
        return $model->fresh();
    }

    /**
     * Check if a report is signed.
     * 
     * @param Model $model
     * @return bool
     */
    public function isReportSigned(Model $model): bool
    {
        return !is_null($model->signature_hash);
    }

    /**
     * Verify the integrity of a signature.
     * 
     * @param Model $model
     * @return bool
     */
    public function verifySignature(Model $model): bool
    {
        if (!$this->isReportSigned($model)) {
            return false;
        }
        
        // Get the user who signed
        $user = User::find($model->submitted_by);
        if (!$user) {
            return false;
        }
        
        // Reconstruct the signature using stored data
        $dateIdentifier = $this->extractDateIdentifier($model);
        
        $submittedAt = $model->submitted_at instanceof \Carbon\Carbon 
            ? $model->submitted_at->toDateTimeString() 
            : \Carbon\Carbon::parse($model->submitted_at)->toDateTimeString();

        // Build signature data string
        $data = sprintf(
            '%d|%d|%s|%s|%s',
            $model->submitted_by,
            $this->extractCentreId($model),
            $dateIdentifier,
            $submittedAt,
            config('app.key')
        );
        
        $expectedHash = hash('sha256', $data);
        
        return hash_equals($expectedHash, $model->signature_hash);
    }

    /**
     * Get signature information for display.
     * 
     * @param Model $model
     * @return array|null
     */
    public function getSignatureInfo(Model $model): ?array
    {
        if (!$this->isReportSigned($model)) {
            return null;
        }
        
        $submitter = User::find($model->submitted_by);
        
        return [
            'is_signed' => true,
            'submitted_by' => [
                'id' => $submitter?->id,
                'name' => $submitter?->name,
                'role' => $submitter?->role,
            ],
            'submitted_at' => $model->submitted_at,
            'signature_hash' => $model->signature_hash,
            'is_valid' => $this->verifySignature($model),
        ];
    }

    /**
     * Check if a user can modify a report.
     * 
     * @param Model $model
     * @return bool
     */
    public function canModify(Model $model): bool
    {
        return !$this->isReportSigned($model);
    }

    /**
     * Extract date identifier from model.
     * 
     * @param Model $model
     * @return string
     */
    private function extractDateIdentifier(Model $model): string
    {
        // For daily reports
        if (isset($model->date)) {
            return $model->date instanceof \Carbon\Carbon 
                ? $model->date->format('Y-m-d')
                : $model->date;
        }
        
        // For weekly reports
        if (isset($model->week_start)) {
            return $model->week_start instanceof \Carbon\Carbon
                ? $model->week_start->format('Y-m-d')
                : $model->week_start;
        }
        
        throw new \Exception('Unable to extract date identifier from model');
    }

    /**
     * Extract centre_id from model.
     * 
     * @param Model $model
     * @return int
     */
    private function extractCentreId(Model $model): int
    {
        if (isset($model->centre_id)) {
            return $model->centre_id;
        }
        
        if (method_exists($model, 'centre') && $model->centre) {
            return $model->centre->id;
        }
        
        throw new \Exception('Unable to extract centre_id from model');
    }

    /**
     * Get all signed reports for a centre.
     * 
     * @param int $centreId
     * @param string $modelClass
     * @return \Illuminate\Database\Eloquent\Collection
     */
    public function getSignedReports(int $centreId, string $modelClass)
    {
        return $modelClass::where('centre_id', $centreId)
            ->whereNotNull('signature_hash')
            ->orderBy('submitted_at', 'desc')
            ->get();
    }
}
