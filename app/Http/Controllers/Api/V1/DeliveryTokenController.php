<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DeliveryTokenController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(Request $request): JsonResponse
    {
        abort_unless($request->user()->isRestaurantOwner(), 403);

        $request->user()->tokens()->where('name', 'delivery-gps')->delete();

        $token = $request->user()->createToken('delivery-gps', ['delivery:update']);

        return response()->json([
            'data' => [
                'token' => $token->plainTextToken,
                'abilities' => ['delivery:update'],
            ],
        ], 201);
    }
}
