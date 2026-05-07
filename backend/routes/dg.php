<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\DG\DashboardController;
use App\Http\Controllers\Api\V1\DG\ZonesController;
use App\Http\Controllers\Api\V1\DG\BilanController;

/*
|--------------------------------------------------------------------------
| DG (Direction Générale) API Routes
|--------------------------------------------------------------------------
*/

Route::prefix('dg')->middleware(['auth:sanctum'])->group(function () {
    // Dashboard & Strategic Monitoring
    Route::prefix('dashboard')->group(function () {
        Route::get('/', [DashboardController::class, 'index']);
        Route::get('/ranking', [DashboardController::class, 'ranking']);
    });
    Route::get('/alerts', [DashboardController::class, 'alerts']);

    // Zone Exploration
    Route::get('/zones', [ZonesController::class, 'index']);
    Route::get('/zones/{id}', [ZonesController::class, 'show']);

    // National Bilan & Validation
    Route::prefix('bilan')->group(function () {
        Route::get('/status', [BilanController::class, 'status']);
        Route::get('/module-data', [BilanController::class, 'getModuleData']);
        Route::get('/filters-metadata', [BilanController::class, 'getFiltersMetadata']);
        Route::post('/validate', [BilanController::class, 'validateNational']);
    });
});
