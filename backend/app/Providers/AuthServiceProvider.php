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
        
        // Unite Maintenance Models
        \App\Models\Unite\U2MaintenanceBilan::class       => \App\Policies\U2ConsolidationPolicy::class,
        \App\Models\Unite\U2SrDiagnostic::class           => \App\Policies\U2ConsolidationPolicy::class,
        \App\Models\Unite\U2EnergieStep::class            => \App\Policies\U2ConsolidationPolicy::class,
        \App\Models\Unite\U2EnergieSr::class              => \App\Policies\U2ConsolidationPolicy::class,
        \App\Models\Unite\U2WeeklyCurative::class          => \App\Policies\U2ConsolidationPolicy::class,
        \App\Models\Unite\U2WeeklyPreventive::class        => \App\Policies\U2ConsolidationPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        //
    }
}
