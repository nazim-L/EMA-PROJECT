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

    /**
     * U2ValidationController constructor
     * @param U2ValidationService $validationService Service managing the validation state machine
     */
    public function __construct(U2ValidationService $validationService)

    /**
     * Submit a record for validation to the next level
     * @param string $model Model name
     * @param int $id Record ID
     * @return JsonResponse
     */
    public function submit(string $model, int $id): JsonResponse
    {
        return $this->handleTransition($model, $id, 'submit');
    }

    /**
     * Validate a previously submitted record
     * @param string $model Model name
     * @param int $id Record ID
     * @return JsonResponse
     */
    public function validateRecord(string $model, int $id): JsonResponse
    {
        return $this->handleTransition($model, $id, 'validate', [auth()->user()]);
    }

    /**
     * Reject a submitted record with a reason
     * @param Request $request Contains the rejection reason
     * @param string $model Model name
     * @param int $id Record ID
     * @return JsonResponse
     */
    public function reject(Request $request, string $model, int $id): JsonResponse
    {
        $validated = $request->validate([
            'reason' => 'required|string'
        ]);

        return $this->handleTransition($model, $id, 'reject', [auth()->user(), $validated['reason']]);
    }

    /**
     * Finalize and sign a validated record
     * @param string $model Model name
     * @param int $id Record ID
     * @return JsonResponse
     */
    public function sign(string $model, int $id): JsonResponse
    {
        return $this->handleTransition($model, $id, 'sign', [auth()->user()]);
    }

    /**
     * Generic handler for performing status transitions via the validation service
     * @param string $modelName Target model
     * @param int $id Record identifier
     * @param string $method Service method to call
     * @param array $extraParams Additional parameters for the service
     * @return JsonResponse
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
     * Resolve the model class and retrieve the instance
     * @param string $modelName Model short name
     * @param int $id Primary key
     * @return mixed Eloquent instance
     * @throws ModelNotFoundException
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
