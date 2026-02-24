<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\Unite\U2ConsolidationController;
use App\Http\Controllers\Api\V1\Unite\U2EntryController;

Route::prefix('unite')->middleware(['auth:sanctum', 'role:unite_validator'])->group(function () {
    
    // Dynamic Consolidation Endpoints
    // Example: GET /api/unite/consolidated/U2CollecteDaily
    Route::get('consolidated/{modelClass}', [U2ConsolidationController::class, 'index']);
    
    // Status Transitions (draft -> validated -> signed)
    // Example: POST /api/unite/status/U2CollecteDaily/123
    Route::post('status/{modelClass}/{id}', [U2ConsolidationController::class, 'updateStatus']);

    // Unit Entry Handlers
    Route::post('entry/diagnostic', [U2EntryController::class, 'storeDiagnostic']);
    Route::post('entry/maintenance', [U2EntryController::class, 'storeMaintenance']);
    
});
