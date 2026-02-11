<?php

namespace App\Policies;

use App\Models\Centre;
use App\Models\User;

class CentrePolicy
{
    /**
     * Determine whether the user can view the centre.
     */
    public function view(User $user, Centre $centre): bool
    {
        // DG and Zone Admin scopes
        if ($user->dg_id) return true;
        if ($user->zone_id && $centre->unite->zone_id === $user->zone_id) return true;
        if ($user->unite_id && $centre->unite_id === $user->unite_id) return true;

        // Centre Scope: Can only see THEIR centre
        if ($user->centre_id) {
            return $user->centre_id === $centre->id;
        }

        return false;
    }

    /**
     * Determine whether the user can modify operational data for this centre.
     */
    public function operate(User $user, Centre $centre): bool
    {
        // Only specific roles/access levels might edit
        // For now, assume stricty Centre Users operate on their centre
        if ($user->centre_id) {
            return $user->centre_id === $centre->id;
        }

        return false;
    }
}
