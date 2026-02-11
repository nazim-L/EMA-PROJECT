<?php

namespace App\Policies;

use App\Models\Sr;
use App\Models\User;
use Illuminate\Auth\Access\HandlesAuthorization;

class SrPolicy
{
    use HandlesAuthorization;

    public function before(User $user, $ability)
    {
        if (!$user->centre_sr_id) {
            return false;
        }
        
        // Admin of the Centre SR has full access to his centre
        if ($user->role && $user->role->name === 'centre_sr_admin') {
            // We still check ownership in methods, but this allows bypassing some generic checks if needed
            // For strictness, we'll delegate to specific methods to ensure centre_sr_id matches
        }
    }

    public function viewAny(User $user)
    {
        return true;
    }

    public function view(User $user, Sr $sr)
    {
        return $user->centre_sr_id === $sr->centre_sr_id;
    }

    public function create(User $user)
    {
        // Only Admin can create Infrastructure
        return $user->role->name === 'centre_sr_admin';
    }

    public function update(User $user, Sr $sr)
    {
        // Only Admin can update Infrastructure
        return $user->centre_sr_id === $sr->centre_sr_id && $user->role->name === 'centre_sr_admin';
    }

    public function delete(User $user, Sr $sr)
    {
        if ($user->centre_sr_id !== $sr->centre_sr_id) return false;
        if ($user->role->name !== 'centre_sr_admin') return false;

        // Business Rule: Cannot delete if data exists
        if ($sr->exploitations()->exists() || $sr->costs()->exists() || $sr->shutdowns()->exists()) {
            return false;
        }

        return true;
    }
}
