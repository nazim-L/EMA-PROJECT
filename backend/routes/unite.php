 <?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\Unite\U2ConsolidationController;
use App\Http\Controllers\Api\V1\Unite\U2EntryController;

Route::prefix('unite')->middleware(['auth:sanctum', 'role:admin_centre,unite_admin,unite_validator,unite_signer'])->group(function () {
    
    // Dynamic Consolidation Endpoints
    // GET  /api/v1/unite/consolidated/U2SrDiagnostic
    // PUT  /api/v1/unite/consolidated/U2SrDiagnostic/{id}
    Route::get('consolidated/{modelClass}', [U2ConsolidationController::class, 'index']);
    Route::put('consolidated/{modelClass}/{id}', [U2ConsolidationController::class, 'update']);
    
    // Dashboard Stats
    Route::get('dashboard-stats', [\App\Http\Controllers\Api\V1\Unite\DashboardController::class, 'stats']);
    Route::get('dashboard-trends', [\App\Http\Controllers\Api\V1\Unite\DashboardController::class, 'trends']);
    Route::get('dashboard-bilan', [\App\Http\Controllers\Api\V1\Unite\DashboardController::class, 'bilan']);
    
    // Status Transitions (draft -> validated -> signed)
    Route::post('status/{modelClass}/{id}', [U2ConsolidationController::class, 'updateStatus']);

    // Filter Metadata
    Route::get('filters/metadata', [U2ConsolidationController::class, 'getFiltersMetadata']);

    // Unit Entry Handlers
    Route::post('entry/sr',              [U2EntryController::class, 'storeSrStatique']);
    Route::post('entry/sr-exploitation', [U2EntryController::class, 'storeSrExploitation']);
    Route::post('entry/sr-arret',        [U2EntryController::class, 'storeSrArret']);
    Route::post('entry/sr-highlights',   [U2EntryController::class, 'storeSrHighlights']);
    Route::post('entry/diagnostic',      [U2EntryController::class, 'storeDiagnostic']);
    Route::post('entry/maintenance',            [U2EntryController::class, 'storeMaintenance']);
    Route::post('entry/maintenance-reparation', [U2EntryController::class, 'storeReparation']);
    Route::post('entry/maintenance-pieces',     [U2EntryController::class, 'storePieces']);
    Route::post('entry/energie-step',           [U2EntryController::class, 'storeEnergieStep']);
    Route::post('entry/energie-sr',             [U2EntryController::class, 'storeEnergieSr']);

    // Module Saisie Frais d'Exploitation STEP (Unité Level)
    Route::get('frais-step', [\App\Http\Controllers\Api\V1\Unite\FraisStepController::class, 'index']);
    Route::post('frais-step', [\App\Http\Controllers\Api\V1\Unite\FraisStepController::class, 'store']);

    // Module Saisie Moyens Matériels (Unité Level)
    Route::get('moyens-materiels', [\App\Http\Controllers\Api\V1\Unite\U2MoyenMaterielController::class, 'index']);
    Route::post('moyens-materiels', [\App\Http\Controllers\Api\V1\Unite\U2MoyenMaterielController::class, 'store']);
    
    Route::get('effectifs', [\App\Http\Controllers\Api\V1\Unite\EffectifController::class, 'index']);
    Route::post('effectifs', [\App\Http\Controllers\Api\V1\Unite\EffectifController::class, 'store']);

    // Module Saisie Frais d'Exploitation SR (Unité Level)
    Route::get('frais-sr', [\App\Http\Controllers\Api\V1\Unite\FraisSrController::class, 'index']);
    Route::post('frais-sr', [\App\Http\Controllers\Api\V1\Unite\FraisSrController::class, 'store']);

    // Cost Completion
    Route::post('couts/centres/{id}/complete', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'completeCentresCosts']);
    Route::post('couts/sr/{id}/complete', [\App\Http\Controllers\Api\V1\Unite\U2EntryController::class, 'completeSrCosts']);
    
    // Validation Workflow
    Route::post('u2/{model}/{id}/submit', [\App\Http\Controllers\Api\V1\Unite\U2ValidationController::class, 'submit']);
    Route::post('u2/{model}/{id}/validate', [\App\Http\Controllers\Api\V1\Unite\U2ValidationController::class, 'validateRecord']);
    Route::post('u2/{model}/{id}/reject', [\App\Http\Controllers\Api\V1\Unite\U2ValidationController::class, 'reject']);
    
    // Digital Signature
    Route::post('u2/{model}/{id}/sign', [\App\Http\Controllers\Api\V1\Unite\U2SignatureController::class, 'sign']);

    // Module Ratios d'Exploitation (Unité Level)
    Route::get('ratios-exploitation', [\App\Http\Controllers\Api\V1\Unite\RatiosExploitationController::class, 'index']);
    Route::post('ratios-exploitation', [\App\Http\Controllers\Api\V1\Unite\RatiosExploitationController::class, 'store']);
});
