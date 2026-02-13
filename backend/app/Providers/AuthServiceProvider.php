<?php

namespace App\Providers;

// use Illuminate\Support\Facades\Gate;
use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        \App\Models\Sr::class => \App\Policies\SrPolicy::class,
        \App\Models\CentreCommuneDaily::class => \App\Policies\CentreCommuneDailyPolicy::class,
        \App\Models\DailyInterventions::class => \App\Policies\DailyInterventionsPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        //
    }
}
