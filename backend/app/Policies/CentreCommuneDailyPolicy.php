<?php

namespace App\Policies;

use App\Models\CentreCommuneDaily;
use App\Models\User;

class CentreCommuneDailyPolicy
{
    /**
     * Determine whether the user can view the daily record.
     */
    public function view(User $user, CentreCommuneDaily $daily): bool
    {
        // Delegation up the hierarchy
        if ($user->dg_id) return true;
        if ($user->zone_id && $daily->centre->unite->zone_id === $user->zone_id) return true;
        if ($user->unite_id && $daily->centre->unite_id === $user->unite_id) return true;

        // Centre Scope
        return $user->centre_id === $daily->centre_id;
    }

    /**
     * Determine whether the user can create daily records.
     */
    public function create(User $user): bool
    {
        // Only Centre users creates data
        return !is_null($user->centre_id);
    }

    /**
     * Determine whether the user can update the daily record.
     */
    public function update(User $user, CentreCommuneDaily $daily): bool
    {
        // 1. Must own the centre
        if ($user->centre_id !== $daily->centre_id) return false;

        // 2. Must not be locked
        if ($daily->is_locked) return false;

        // 3. Status must be draft or rejected
        return in_array($daily->status, ['draft', 'rejected']);
    }

    /**
     * Determine whether the user can delete the daily record.
     * Usually forbidden, but if allowed:
     */
    public function delete(User $user, CentreCommuneDaily $daily): bool
    {
        // Strict: only draft can be deleted
        return $this->update($user, $daily) && $daily->status === 'draft';
    }
}
