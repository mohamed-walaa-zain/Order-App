<?php

use App\Models\Address;
use App\Models\DeliveryLocation;
use App\Models\Order;
use App\Models\Restaurant;
use App\Models\User;
use Laravel\Sanctum\Sanctum;

function trackingOrder(string $status = 'on_the_way'): array
{
    $customer = User::factory()->customer()->create();
    $owner = User::factory()->restaurantOwner()->create();
    $restaurant = Restaurant::factory()->for($owner)->create([
        'latitude' => 30.0444200,
        'longitude' => 31.2357120,
    ]);
    $address = Address::factory()->for($customer)->create([
        'latitude' => 30.0600000,
        'longitude' => 31.2500000,
    ]);
    $order = Order::factory()->create([
        'user_id' => $customer->id,
        'restaurant_id' => $restaurant->id,
        'address_id' => $address->id,
        'status' => $status,
    ]);

    return compact('customer', 'owner', 'restaurant', 'address', 'order');
}

it('allows a customer to track their own order', function () {
    ['customer' => $customer, 'order' => $order] = trackingOrder();
    DeliveryLocation::factory()->for($order)->create([
        'latitude' => 30.0500000,
        'longitude' => 31.2400000,
    ]);
    Sanctum::actingAs($customer, ['*']);

    $this->getJson("/api/v1/orders/{$order->id}/tracking")
        ->assertOk()
        ->assertJsonPath('data.order_id', $order->id)
        ->assertJsonPath('data.tracking_active', true)
        ->assertJsonPath('data.location.latitude', '30.0500000');
});

it('prevents a customer from tracking another customer order', function () {
    ['order' => $order] = trackingOrder();
    Sanctum::actingAs(User::factory()->customer()->create(), ['*']);

    $this->getJson("/api/v1/orders/{$order->id}/tracking")->assertForbidden();
});

it('requires authentication to view tracking', function () {
    ['order' => $order] = trackingOrder();

    $this->getJson("/api/v1/orders/{$order->id}/tracking")->assertUnauthorized();
});

it('allows a restaurant owner to view tracking for their restaurant order', function () {
    ['owner' => $owner, 'order' => $order] = trackingOrder();
    Sanctum::actingAs($owner, ['*']);

    $this->getJson("/api/v1/orders/{$order->id}/tracking")->assertOk();
});

it('prevents a restaurant owner from viewing another restaurant tracking', function () {
    ['order' => $order] = trackingOrder();
    Sanctum::actingAs(User::factory()->restaurantOwner()->create(), ['*']);

    $this->getJson("/api/v1/orders/{$order->id}/tracking")->assertForbidden();
});

it('allows an admin to view order tracking', function () {
    ['order' => $order] = trackingOrder();
    $admin = User::factory()->create(['role' => User::ROLE_ADMIN]);
    Sanctum::actingAs($admin, ['*']);

    $this->getJson("/api/v1/orders/{$order->id}/tracking")->assertOk();
});

it('creates a scoped token for a restaurant delivery device', function () {
    $owner = User::factory()->restaurantOwner()->create();
    Sanctum::actingAs($owner, ['*']);

    $this->postJson('/api/v1/delivery-tokens')
        ->assertCreated()
        ->assertJsonPath('data.abilities.0', 'delivery:update');
});

it('allows an authorized restaurant service to update an on the way order', function () {
    ['owner' => $owner, 'order' => $order] = trackingOrder();
    Sanctum::actingAs($owner, ['delivery:update']);

    $this->postJson("/api/v1/orders/{$order->id}/location", [
        'latitude' => 31.123456,
        'longitude' => 30.123456,
    ])->assertCreated();

    $this->assertDatabaseHas('delivery_locations', [
        'order_id' => $order->id,
        'latitude' => 31.123456,
        'longitude' => 30.123456,
    ]);
});

it('requires authentication to update a delivery location', function () {
    ['order' => $order] = trackingOrder();

    $this->postJson("/api/v1/orders/{$order->id}/location", [
        'latitude' => 31.123456,
        'longitude' => 30.123456,
    ])->assertUnauthorized();
});

it('prevents an unauthorized token from updating location', function () {
    ['owner' => $owner, 'order' => $order] = trackingOrder();
    Sanctum::actingAs($owner, ['orders:read']);

    $this->postJson("/api/v1/orders/{$order->id}/location", [
        'latitude' => 31.123456,
        'longitude' => 30.123456,
    ])->assertForbidden();
});

it('prevents location updates for another restaurant order', function () {
    ['order' => $order] = trackingOrder();
    Sanctum::actingAs(User::factory()->restaurantOwner()->create(), ['delivery:update']);

    $this->postJson("/api/v1/orders/{$order->id}/location", [
        'latitude' => 31.123456,
        'longitude' => 30.123456,
    ])->assertForbidden();
});

it('rejects invalid latitude and longitude', function () {
    ['owner' => $owner, 'order' => $order] = trackingOrder();
    Sanctum::actingAs($owner, ['delivery:update']);

    $this->postJson("/api/v1/orders/{$order->id}/location", [
        'latitude' => 91,
        'longitude' => -181,
    ])->assertUnprocessable()->assertJsonValidationErrors(['latitude', 'longitude']);
});

it('accepts locations only while the order is on the way', function (string $status) {
    ['owner' => $owner, 'order' => $order] = trackingOrder($status);
    Sanctum::actingAs($owner, ['delivery:update']);

    $this->postJson("/api/v1/orders/{$order->id}/location", [
        'latitude' => 31.123456,
        'longitude' => 30.123456,
    ])->assertUnprocessable()->assertJsonValidationErrors(['order']);
})->with(['pending', 'delivered', 'cancelled']);

it('retains location history and returns the latest location', function () {
    ['owner' => $owner, 'order' => $order] = trackingOrder();
    $first = DeliveryLocation::factory()->for($order)->create([
        'latitude' => 30.1000000,
        'longitude' => 31.1000000,
        'recorded_at' => now()->subMinute(),
    ]);
    $latest = DeliveryLocation::factory()->for($order)->create([
        'latitude' => 30.2000000,
        'longitude' => 31.2000000,
        'recorded_at' => now(),
    ]);
    Sanctum::actingAs($owner, ['*']);

    $this->getJson("/api/v1/orders/{$order->id}/tracking")
        ->assertOk()
        ->assertJsonPath('data.location.id', $latest->id);

    $this->getJson("/api/v1/orders/{$order->id}/tracking/history")
        ->assertOk()
        ->assertJsonCount(2, 'data')
        ->assertJsonPath('data.0.id', $first->id)
        ->assertJsonPath('data.1.id', $latest->id);
});

it('does not expose full location history to customers', function () {
    ['customer' => $customer, 'order' => $order] = trackingOrder();
    Sanctum::actingAs($customer, ['*']);

    $this->getJson("/api/v1/orders/{$order->id}/tracking/history")->assertForbidden();
});

it('does not let a delivery device token use the rest of the owner account', function () {
    ['owner' => $owner, 'order' => $order] = trackingOrder();
    $token = $owner->createToken('delivery-gps', ['delivery:update'])->plainTextToken;

    foreach ([
        ['GET', '/api/v1/orders'],
        ['GET', "/api/v1/orders/{$order->id}"],
        ['PUT', "/api/v1/restaurants/{$order->restaurant_id}"],
        ['DELETE', "/api/v1/restaurants/{$order->restaurant_id}"],
        ['POST', '/api/v1/delivery-tokens'],
        ['GET', '/api/v1/me'],
    ] as [$method, $url]) {
        $this->withToken($token)->json($method, $url, ['name' => 'Taken over'])->assertForbidden();
    }

    $this->withToken($token)->postJson("/api/v1/orders/{$order->id}/location", [
        'latitude' => 31.1,
        'longitude' => 30.1,
    ])->assertCreated();
});

it('limits how fast one customer can place orders', function () {
    Sanctum::actingAs(User::factory()->customer()->create(), ['*']);

    foreach (range(1, 5) as $attempt) {
        $this->postJson('/api/v1/orders', [])->assertUnprocessable();
    }

    $this->postJson('/api/v1/orders', [])->assertTooManyRequests();
});
