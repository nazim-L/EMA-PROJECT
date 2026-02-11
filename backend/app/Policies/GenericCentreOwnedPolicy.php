<?php

namespace App\Policies;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;

class GenericCentreOwnedPolicy
{
    public function view(User $user, Model $model): bool
    {
        // Must belong to the same centre (Delegation logic omitted for brevity, focusing on Centre User)
        // Adjust model access logic if it uses 'daily->centre_id' or direct 'centre_id'
        
        $centreId = null;
        if (isset($model->centre_id)) {
            $centreId = $model->centre_id;
        } elseif (method_exists($model, 'daily')) {
            $centreId = $model->daily->centre_id;
        } elseif (method_exists($model, 'weekly')) {
            $centreId = $model->weekly->centre_id;
        }

        return $user->centre_id === $centreId;
    }

    public function create(User $user): bool
    {
         return !is_null($user->centre_id);
    }

    public function update(User $user, Model $model): bool
    {
        if (!$this->view($user, $model)) return false;

        // If locked logic applies
        if (method_exists($model, 'daily') && $model->daily->is_locked) return false;

        return true;
    }

    public function delete(User $user, Model $model): bool
    {
        return $this->update($user, $model);
    }
}
