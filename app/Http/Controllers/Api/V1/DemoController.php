<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;
use Database\Seeders\DemoSeeder;
use Illuminate\Http\Request;

class DemoController extends Controller
{
    public function __invoke(Request $request)
    {
        // Only the separate demo deployment, whose database holds fictional data alone, opens this door.
        abort_unless(config('app.demo'), 404);

        $role = $request->validate(['role' => 'required|string|in:customer,owner,admin'])['role'];

        (new DemoSeeder)->run();

        $user = User::query()->where('email', DemoSeeder::email($role))->firstOrFail();

        return response()->json([
            'data' => [
                'user' => new UserResource($user),
                'token' => $user->createToken('demo')->plainTextToken,
            ],
        ]);
    }
}
