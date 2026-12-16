<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

// Fictional data for the public role demo. Safe to run on every demo entry: it only fills what is missing.
class DemoSeeder extends Seeder
{
    public const DOMAIN = 'demo.order-app.invalid';

    public function run(): void
    {
        $customer = $this->user('customer', 'Demo Customer', User::ROLE_CUSTOMER);
        $owner = $this->user('owner', 'Demo Restaurant Owner', User::ROLE_RESTAURANT_OWNER);
        $otherOwner = $this->user('owner2', 'Nile Grill Owner', User::ROLE_RESTAURANT_OWNER);
        $this->user('admin', 'Demo Admin', User::ROLE_ADMIN);

        $kitchen = $this->restaurant($owner, 'Cairo Kitchen', '12 Tahrir Street, Cairo', 30.0444200, 31.2357120, [
            ['Koshari Bowl', 'Rice, lentils, pasta, chickpeas, and spicy tomato sauce.', 85],
            ['Chicken Shawarma', 'Marinated chicken, garlic sauce, pickles, and fresh bread.', 120],
            ['Om Ali', 'Warm Egyptian pastry pudding with nuts and cream.', 70],
        ]);
        $grill = $this->restaurant($otherOwner, 'Nile Grill', '5 Corniche Road, Giza', 30.0131000, 31.2089000, [
            ['Mixed Grill Plate', 'Kofta, shish tawook, rice, and tahini.', 210],
            ['Grilled Halloumi Salad', 'Greens, tomatoes, olives, and grilled halloumi.', 95],
        ]);

        $address = $customer->addresses()->firstOrCreate(['label' => 'Home'], [
            'address_line' => '20 Zamalek Street',
            'city' => 'Cairo',
            'phone' => '01000000000',
            'latitude' => 30.0626000,
            'longitude' => 31.2197000,
        ]);

        if (! $customer->orders()->exists()) {
            foreach ([[$kitchen, 'delivered'], [$kitchen, 'pending'], [$grill, 'preparing'], [$grill, 'on_the_way']] as [$restaurant, $status]) {
                $meal = $restaurant->meals()->first();
                $order = $customer->orders()->create([
                    'restaurant_id' => $restaurant->id,
                    'address_id' => $address->id,
                    'status' => $status,
                    'total_price' => $meal->price * 2,
                ]);
                $order->items()->create(['meal_id' => $meal->id, 'quantity' => 2, 'price' => $meal->price]);
            }
        }

        // Keep a few restaurant owner applications waiting, so the admin always has something to approve or refuse.
        $pending = User::query()->whereHas('restaurantOwnerApplications', fn ($q) => $q->where('status', 'pending'))->count();
        foreach (array_slice(['Alex Seafood', 'Luxor Bakery', 'Aswan Juice Bar'], 0, max(0, 3 - $pending)) as $business) {
            $applicant = $this->user('applicant.'.Str::lower(Str::random(8)), $business.' Applicant', User::ROLE_CUSTOMER);
            $applicant->restaurantOwnerApplications()->create([
                'business_name' => $business,
                'notes' => 'Demo application.',
                'status' => 'pending',
            ]);
        }
    }

    public static function email(string $kind): string
    {
        return $kind.'@'.self::DOMAIN;
    }

    private function user(string $kind, string $name, string $role): User
    {
        $user = User::query()->firstOrCreate(['email' => self::email($kind)], [
            'name' => $name,
            'password' => Str::password(40),
        ]);
        $user->forceFill(['role' => $role])->save();

        return $user;
    }

    private function restaurant(User $owner, string $name, string $address, float $lat, float $lng, array $meals)
    {
        $restaurant = $owner->restaurants()->firstOrCreate(['name' => $name], [
            'address' => $address,
            'is_open' => true,
            'latitude' => $lat,
            'longitude' => $lng,
        ]);

        if (! $restaurant->meals()->exists()) {
            foreach ($meals as [$meal, $description, $price]) {
                $restaurant->meals()->create(['name' => $meal, 'description' => $description, 'price' => $price, 'is_available' => true]);
            }
        }

        return $restaurant;
    }
}
