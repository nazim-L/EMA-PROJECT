<?php

namespace App\Policies;

use App\Models\PointNoir;
use App\Models\User;

class PointNoirPolicy extends GenericCentreOwnedPolicy
{
    /**
     * Determine whether the user can view the point noir.
     */
    public function view(User $user, PointNoir $pointNoir = null): bool // null for list check
    {
        if ($pointNoir) {
            return parent::view($user, $pointNoir);
        }
        return !is_null($user->centre_id); // Can see list if attached to centre
    }
}
