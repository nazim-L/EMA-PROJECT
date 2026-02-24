<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Auth\Access\HandlesAuthorization;

class U2ConsolidationPolicy
{
    use HandlesAuthorization;

    /**
     * Perform pre-authorization checks.
     */
    public function before(User $user, $ability)
    {
        if ($user->hasRole('admin')) {
            return true;
        }
    }

    /**
     * Determine whether the user can view the record.
     */
    public function view(User $user, Model $record)
    {
        // Must belong to the same Unité
        return $user->unite_id === $record->unite_id;
    }

    /**
     * Determine whether the user can update the record status.
     */
    public function update(User $user, Model $record)
    {
        // Must have Unite manager/validator role + same Unité
        return $user->hasRole('unite_validator') && $user->unite_id === $record->unite_id;
    }

    /**
     * Determine whether the user can sign the record.
     */
    public function sign(User $user, Model $record)
    {
        // Must have Unite signer role + same Unité
        return $user->hasRole('unite_signer') && $user->unite_id === $record->unite_id;
    }
}
