<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDeliveryLocationRequest;
use App\Http\Resources\DeliveryLocationResource;
use App\Http\Resources\OrderTrackingResource;
use App\Models\Order;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\ValidationException;

class OrderTrackingController extends Controller
{
    public function show(Order $order): OrderTrackingResource
    {
        Gate::authorize('viewTracking', $order);

        return new OrderTrackingResource(
            $order->load('restaurant', 'address', 'latestDeliveryLocation')
        );
    }

    public function store(StoreDeliveryLocationRequest $request, Order $order)
    {
        Gate::authorize('updateDeliveryLocation', $order);

        if (! $request->user()->tokenCan('delivery:update')) {
            abort(403, 'This API token cannot update delivery locations.');
        }

        if ($order->status !== 'on_the_way') {
            throw ValidationException::withMessages([
                'order' => ['Location updates are only accepted while the order is on the way.'],
            ]);
        }

        $location = $order->deliveryLocations()->create([
            ...$request->validated(),
            'recorded_at' => now(),
        ]);

        return (new DeliveryLocationResource($location))
            ->response()
            ->setStatusCode(201);
    }

    public function history(Order $order)
    {
        Gate::authorize('viewTrackingHistory', $order);

        return DeliveryLocationResource::collection(
            $order->deliveryLocations()->oldest('recorded_at')->paginate(100)
        );
    }
}
