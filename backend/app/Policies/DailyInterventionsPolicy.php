<?php

namespace App\Policies;

use App\Models\DailyInterventions;
use App\Models\User;

class DailyInterventionsPolicy extends GenericCentreOwnedPolicy
{
    public function view(User $user, DailyInterventions $model): bool
    {
        return parent::view($user, $model);
    }
    
    // Create/Update handled by parent logic checking daily->is_locked
}
