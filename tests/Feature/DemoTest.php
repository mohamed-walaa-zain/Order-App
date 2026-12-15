<?php

namespace Tests\Feature;

use App\Models\Order;
use App\Models\RestaurantOwnerApplication;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DemoTest extends TestCase
{
    use RefreshDatabase;

    public function test_demo_is_closed_unless_demo_mode_is_on(): void
    {
        config(['app.debug' => false]);
        $this->postJson('/api/v1/demo', ['role' => 'admin'])->assertNotFound();
        $this->assertSame(0, User::count());
    }

    public function test_each_role_gets_a_working_session(): void
    {
        config(['app.demo' => true]);

        foreach (['customer' => 'customer', 'owner' => 'restaurant_owner', 'admin' => 'admin'] as $role => $stored) {
            $token = $this->postJson('/api/v1/demo', ['role' => $role])
                ->assertOk()
                ->assertJsonPath('data.user.role', $stored)
                ->json('data.token');

            $this->app['auth']->forgetGuards();
            $this->withToken($token)->getJson('/api/v1/me')->assertOk()->assertJsonPath('data.role', $stored);
        }

        $this->postJson('/api/v1/demo', ['role' => 'root'])->assertUnprocessable();
    }

    public function test_admin_sees_every_restaurants_orders_and_can_review_owners(): void
    {
        config(['app.demo' => true]);
        $token = $this->postJson('/api/v1/demo', ['role' => 'admin'])->json('data.token');

        $orders = $this->withToken($token)->getJson('/api/v1/orders')->assertOk()->json('data');
        $this->assertCount(2, collect($orders)->pluck('restaurant.id')->unique());
        $this->assertSame(Order::count(), count($orders));

        $pending = RestaurantOwnerApplication::where('status', 'pending')->get();
        $this->assertCount(3, $pending);
        $this->withToken($token)->postJson("/api/v1/admin/owner-applications/{$pending[0]->id}/approve")->assertSuccessful();
        $this->withToken($token)->postJson("/api/v1/admin/owner-applications/{$pending[1]->id}/reject")->assertSuccessful();

        // The next visitor finds the queue refilled and nothing duplicated.
        $this->postJson('/api/v1/demo', ['role' => 'customer'])->assertOk();
        $this->assertSame(3, RestaurantOwnerApplication::where('status', 'pending')->count());
        $this->assertSame(4, Order::count());
    }

    public function test_sign_up_is_off_in_demo_mode(): void
    {
        config(['app.demo' => true, 'app.debug' => false]);

        $this->postJson('/api/v1/register', [
            'name' => 'Real Person',
            'email' => 'real@example.com',
            'password' => 'Password123!',
            'password_confirmation' => 'Password123!',
        ])->assertForbidden()->assertJsonPath('message', 'Sign-up is turned off in the demo. Use one of the demo roles.');
    }
}
