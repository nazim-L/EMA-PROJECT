<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Auth\Access\HandlesAuthorization;

class U2ConsolidationPolicy
{
    use HandlesAuthorization;

    /**
     * Perform pre-authorization checks for super admins
     * @param User $user
     * @param string $ability
     * @return bool|null
     */
    public function before(User $user, $ability)
    {
        if ($user->hasRole('admin')) {
            return true;
        }
    }

    /**
     * Determine whether the user can view a specific Level 2 record
     * @param User $user
     * @param Model $record
     * @return bool
     */
    public function view(User $user, Model $record)
    {
        // Must belong to the same Unité
        return $user->unite_id === $record->unite_id;
    }

    /**
     * Determine whether the user can update the workflow status of a record
     * @param User $user
     * @param Model $record
     * @return bool
     */
    public function update(User $user, Model $record)
    {
        // Must have Unite manager/validator role + same Unité
        return $user->hasRole('unite_admin') && $user->unite_id === $record->unite_id;
    }

    /**
     * Determine whether the user can digitally sign and lock a record
     * @param User $user
     * @param Model $record
     * @return bool
     */
    public function sign(User $user, Model $record)
    {
        // Must have Unite signer role + same Unité
        return $user->hasRole('unite_admin') && $user->unite_id === $record->unite_id;
    }
}
