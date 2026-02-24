<?php

namespace App\Http\Controllers\Api\V1\Unite;

use App\Http\Controllers\Controller;
use App\Services\U2SignatureService;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Symfony\Component\HttpKernel\Exception\AccessDeniedHttpException;
use Throwable;

class U2SignatureController extends Controller
{
    protected U2SignatureService $signatureService;

    public function __construct(U2SignatureService $signatureService)
    {
        $this->signatureService = $signatureService;
    }

    /**
     * Digitally sign and lock a Level 2 record.
     * 
     * @param string $model PascalCase model name in App\Models\Unite
     * @param int $id
     */
    public function sign(string $model, int $id): JsonResponse
    {
        try {
            $record = $this->resolveModel($model, $id);

            // 1. Authorization & Policy Check
            $this->authorize('sign', $record);

            // 2. Delegate to Service
            $signedRecord = $this->signatureService->sign($record, auth()->user());

            return response()->json([
                'success' => true,
                'message' => 'Record successfully signed and locked.',
                'token' => $signedRecord->signature_token,
                'status' => 'signed'
            ]);

        } catch (ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Record not found.'], 404);
        } catch (AccessDeniedHttpException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 403);
        } catch (\LogicException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        } catch (Throwable $e) {
            return response()->json(['success' => false, 'message' => 'An unexpected error occurred during signing.'], 500);
        }
    }

    /**
     * Dynamic model resolution.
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
