<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\Zone\DashboardController;
use App\Http\Controllers\Api\V1\Zone\BilanController;

Route::prefix('zone')->middleware(['auth:sanctum'])->group(function () {
    // Analytics & Dashboard
    Route::get('/kpis',             [DashboardController::class, 'kpis']);
    Route::get('/unites',           [DashboardController::class, 'unitesList']);
    Route::get('/dashboard-bilan',  [DashboardController::class, 'dashboardBilan']);
    Route::get('/flux',             [DashboardController::class, 'flux']);
    Route::get('/compare',          [DashboardController::class, 'compare']);
    
    // Bilan Submission
    Route::post('/bilan/submit', [BilanController::class, 'submitToDG']);
    Route::get('/bilan/status', [BilanController::class, 'getStatus']);
});
