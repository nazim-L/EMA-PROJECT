<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\Centre\CentreCommuneController;
use App\Http\Controllers\Api\V1\Centre\CentreStaticsController;
use App\Http\Controllers\Api\V1\Centre\DailyHeaderController;
use App\Http\Controllers\Api\V1\Centre\DailyInterventionsController;
use App\Http\Controllers\Api\V1\Centre\DailyTravauxController;
use App\Http\Controllers\Api\V1\Centre\DailyFraisController;
use App\Http\Controllers\Api\V1\Centre\WeeklyDataController;
use App\Http\Controllers\Api\V1\Centre\PointNoirController;
use App\Http\Controllers\Api\V1\Centre\CentreProfileController;
use App\Http\Controllers\Api\V1\Centre\DailyConsolidatedController;
use App\Http\Controllers\Api\V1\Centre\WeeklyConsolidatedController;
use App\Http\Controllers\Api\V1\Centre\NotificationController;
use App\Http\Controllers\Api\V1\CentreSr\SrController;
use App\Http\Controllers\Api\V1\CentreSr\MonthlyReportController;
use App\Http\Controllers\Api\V1\CentreSr\ShutdownController;

use App\Http\Controllers\Api\V1\AuthController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

Route::prefix('v1')->group(function () {
    Route::post('/login', [AuthController::class, 'login']);
});

Route::prefix('v1/centre')->middleware(['auth:sanctum'])->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // 1. Communes Management
    Route::get('/communes', [CentreCommuneController::class, 'index']);
    Route::post('/communes', [CentreCommuneController::class, 'store']);
    Route::put('/communes/{id}', [CentreCommuneController::class, 'update']);
    Route::delete('/communes/{id}', [CentreCommuneController::class, 'destroy']);

    // 2. Static Data
    Route::get('/communes/{commune_id}/statics', [CentreStaticsController::class, 'show']);
    Route::post('/communes/{commune_id}/statics', [CentreStaticsController::class, 'upsert']);

    // 3. Daily Data
    // 3.1 Header
    Route::get('/communes/{commune_id}/daily', [DailyHeaderController::class, 'show']);
    Route::post('/communes/{commune_id}/daily', [DailyHeaderController::class, 'store']);
    Route::post('/daily/{id}/submit', [DailyHeaderController::class, 'submit']);
    Route::get('/daily/consolidated', [DailyConsolidatedController::class, 'index']);

    // 3.2 Details
    // Interventions
    Route::get('/daily/{daily_id}/interventions', [DailyInterventionsController::class, 'show']);
    Route::put('/daily/{daily_id}/interventions', [DailyInterventionsController::class, 'update']);
    
    // Travaux
    Route::get('/daily/{daily_id}/travaux', [DailyTravauxController::class, 'show']);
    Route::put('/daily/{daily_id}/travaux', [DailyTravauxController::class, 'update']);

    // Frais
    Route::get('/daily/{daily_id}/frais', [DailyFraisController::class, 'show']);
    Route::put('/daily/{daily_id}/frais', [DailyFraisController::class, 'update']);

    // 4. Weekly Data
    Route::get('/weekly', [WeeklyDataController::class, 'show']);
    Route::post('/weekly', [WeeklyDataController::class, 'store']); // Generate/Aggregate
    Route::put('/weekly/{id}/preventive', [WeeklyDataController::class, 'updatePreventive']);
    Route::put('/weekly/{id}/curative', [WeeklyDataController::class, 'updateCurative']);
    Route::post('/weekly/{id}/submit', [WeeklyDataController::class, 'submit']); // Digital Signature
    Route::get('/weekly/consolidated', [WeeklyConsolidatedController::class, 'index']);

    // 5. Points Noirs
    Route::apiResource('points-noirs', PointNoirController::class);

    // 6. Centre Profile & Onboarding
    Route::get('/profile', [CentreProfileController::class, 'getProfile']);
    Route::post('/profile/localization', [CentreProfileController::class, 'updateLocalization']);
    Route::post('/profile/complete-onboarding', [CentreProfileController::class, 'completeOnboarding']);
    Route::get('/readiness', [CentreProfileController::class, 'getReadinessScore']);

    // 7. Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::post('/notifications/read-all', [NotificationController::class, 'markAllRead']);
});

// ==========================================
// MODULE: CENTRE SR (Station de Relevage)
// ==========================================
Route::prefix('v1/centre-sr')->middleware(['auth:sanctum'])->group(function () {
    // 1. Gestion des Stations (Infrastructure)
    Route::apiResource('srs', SrController::class);
    
    // 1.1 Gestion des Pompes
    Route::post('/srs/{sr}/pumps', [App\Http\Controllers\Api\V1\CentreSr\SrPumpController::class, 'store']);
    Route::put('/pumps/{id}', [App\Http\Controllers\Api\V1\CentreSr\SrPumpController::class, 'update']);
    Route::delete('/pumps/{id}', [App\Http\Controllers\Api\V1\CentreSr\SrPumpController::class, 'destroy']);

    // 2. Exploitation & Reporting Mensuel
    Route::get('/monthly-report', [MonthlyReportController::class, 'index']);
    Route::post('/exploitation', [MonthlyReportController::class, 'storeExploitation']);
    Route::post('/costs', [MonthlyReportController::class, 'storeCosts']);
    Route::post('/highlights', [MonthlyReportController::class, 'storeHighlights']);
    Route::post('/submit-report', [MonthlyReportController::class, 'submit']);

    // 3. Gestion des Arrêts
    Route::get('/shutdowns', [ShutdownController::class, 'index']);
    Route::post('/shutdowns', [ShutdownController::class, 'store']); // Déclarer un arrêt
    Route::put('/shutdowns/{id}/close', [ShutdownController::class, 'close']); // Clôturer (Remise en service)
});

// ==========================================
// MODULE: NIVEAU UNITE (Level 2)
// ==========================================
Route::prefix('v1/unite')->middleware(['auth:sanctum', 'role:unite_validator'])->group(function () {
    
    // Dynamic Consolidation Endpoints
    Route::get('consolidated/{modelClass}', [\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class, 'index']);
    Route::put('consolidated/{modelClass}/{id}', [\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class, 'update']);
    
    // Status Transitions
    Route::post('status/{modelClass}/{id}', [\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class, 'updateStatus']);

    // Unit Entry Handlers
    Route::post('entry/sr', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'storeSrStatique']);
    Route::post('entry/sr-exploitation', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'storeSrExploitation']);
    Route::post('entry/sr-arret', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'storeSrArret']);
    Route::post('entry/sr-highlights', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'storeSrHighlights']);
    Route::post('entry/diagnostic', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'storeDiagnostic']);
    Route::post('entry/maintenance', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'storeMaintenance']);
    
    // Cost Completion (Critical Feature)
    Route::post('couts/centres/{id}/complete', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'completeCentresCosts']);
    Route::post('couts/sr/{id}/complete', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'completeSrCosts']);
    
    // Validation Workflow
    Route::post('u2/{model}/{id}/submit', [\App\Http\Controllers\Api\V1\Unite\U2ValidationController::class, 'submit']);
    Route::post('u2/{model}/{id}/validate', [\App\Http\Controllers\Api\V1\Unite\U2ValidationController::class, 'validateRecord']);
    Route::post('u2/{model}/{id}/reject', [\App\Http\Controllers\Api\V1\Unite\U2ValidationController::class, 'reject']);
    
    // Digital Signature (Requires unite_signer role)
    Route::post('u2/{model}/{id}/sign', [\App\Http\Controllers\Api\V1\Unite\U2SignatureController::class, 'sign']);

    // Filtering Metadata
    Route::get('filters/metadata', [\App\Http\Controllers\Api\V1\Unite\U2ConsolidationController::class, 'getFiltersMetadata']);
});
