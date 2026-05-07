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

    /**
     * U2SignatureController constructor
     * @param U2SignatureService $signatureService Service to handle the digital signing logic
     */
    public function __construct(U2SignatureService $signatureService)

    /**
     * Digitally sign and lock a Level 2 record for final submission
     * @param string $model PascalCase model name in App\Models\Unite
     * @param int $id The record ID to sign
     * @return JsonResponse Status and signature token
     */
    public function sign(string $model, int $id): JsonResponse
    {
        try {
            $record = $this->resolveModel($model, $id);

            // 1. Authorization & Policy Check
            $this->authorize('sign', $record);

            // 2. Delegate to Service
            $user = auth()->user();
            if (!$user instanceof \App\Models\User) {
                return response()->json(['success' => false, 'message' => 'Utilisateur non authentifié.'], 401);
            }
            $signedRecord = $this->signatureService->sign($record, $user);

            return response()->json([
                'success' => true,
                'message' => 'Record successfully signed and locked.',
                'token' => $signedRecord->signature_token,
                'status' => 'signed'
            ]);

        } catch (ModelNotFoundException $e) {
            return response()->json(['success' => false, 'message' => 'Record not found.'], 404);
        } catch (\Illuminate\Auth\Access\AuthorizationException $e) {
            return response()->json(['success' => false, 'message' => 'Unauthorized: ' . $e->getMessage()], 403);
        } catch (AccessDeniedHttpException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 403);
        } catch (\LogicException $e) {
            return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
        } catch (Throwable $e) {
            \Illuminate\Support\Facades\Log::error("U2 Signature Error on model [{$model}] ID [{$id}]: " . $e->getMessage(), [
                'exception' => $e,
                'trace' => $e->getTraceAsString()
            ]);
            return response()->json(['success' => false, 'message' => 'An unexpected error occurred during signing: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Resolve the model class dynamically based on the string name
     * @param string $modelName Short name of the model
     * @param int $id The record ID
     * @return mixed Eloquent model instance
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
