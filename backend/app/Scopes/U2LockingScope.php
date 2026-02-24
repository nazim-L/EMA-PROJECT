<?php

namespace App\Scopes;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Scope;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;

class U2LockingScope implements Scope
{
    /**
     * Apply the scope to a given Eloquent query builder.
     */
    public function apply(Builder $builder, Model $model)
    {
        // We don't filter out signed records from SELECT,
        // we only prevent write operations.
    }

    /**
     * Extend the query builder with methods to prevent editing signed records.
     */
    public function extend(Builder $builder)
    {
        // Intercepting updates and deletes is better done via Model Events
        // but we can add a check here if needed.
    }
}
