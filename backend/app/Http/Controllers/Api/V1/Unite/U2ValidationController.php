<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use App\Services\U2ValidationService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Auth\Access\AuthorizationException;
use LogicException;
use Throwable;

class U2ValidationController extends Controller
{
    protected U2ValidationService $validationService;

    public function __construct(U2ValidationService $validationService)
    {
        $this->validationService = $validationService;
    }

    /**
     * Submit a record for validation.
     */
    public function submit(string $model, int $id): JsonResponse
    {
        return $this->handleTransition($model, $id, 'submit');
    }

    /**
     * Validate a record.
     */
    public function validateRecord(string $model, int $id): JsonResponse
    {
        return $this->handleTransition($model, $id, 'validate', [auth()->user()]);
    }

    /**
     * Reject a record.
     */
    public function reject(Request $request, string $model, int $id): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'required|string'
        ]);

        return $this->handleTransition($model, $id, 'reject', [auth()->user(), $validated['reason']]);
    }

    /**
     * Sign a record.
     */
    public function sign(string $model, int $id): JsonResponse
    {
        return $this->handleTransition($model, $id, 'sign', [auth()->user()]);
    }

    /**
     * Generic handler for status transitions.
     */
    protected function handleTransition(string $modelName, int $id, string $method, array $extraParams = []): JsonResponse
    {
        try {
            $record = $this->resolveModel($modelName, $id);
            
            // Authorization check: record must belong to the user's unit
            if ($record->unite_id !== auth()->user()->unite_id) {
                return response()->json([
                    'success' => false,
                    'message' => 'Unauthorized: This record does not belong to your unit.'
                ], 403);
            }

            $result = $this->validationService->{$method}($record, ...$extraParams);

            return response()->json([
                'success' => true,
                'status' => $result->status
            ]);

        } catch (ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Record not found.'], 404);
        } catch (LogicException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        } catch (AuthorizationException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 403);
        } catch (Throwable $e) {
            \Illuminate\Support\Facades\Log::error("U2 Validation Error [{$method}] on model [{$modelName}] ID [{$id}]: " . $e->getMessage(), [
                'exception' => $e,
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['success' => false, 'message' => 'An unexpected error occurred: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Dynamically resolve the model class and find the instance.
     */
    protected function resolveModel(string $modelName, int $id)
    {
        $fullClassName = "App\\Models\\Unite\\" . $modelName;

        if (!class_exists($fullClassName)) {
            throw new ModelNotFoundException("Model {$modelName} not found.");
        }

        return $fullClassName::findOrFail($id);
    }
}
