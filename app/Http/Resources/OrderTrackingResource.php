<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class OrderTrackingResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'order_id' => $this->id,
            'status' => $this->status,
            'tracking_active' => $this->status === 'on_the_way',
            'location' => DeliveryLocationResource::make($this->whenLoaded('latestDeliveryLocation')),
            'restaurant' => [
                'id' => $this->restaurant?->id,
                'name' => $this->restaurant?->name,
                'address' => $this->restaurant?->address,
                'latitude' => $this->restaurant?->latitude,
                'longitude' => $this->restaurant?->longitude,
            ],
            'destination' => [
                'label' => $this->address?->label,
                'address_line' => $this->address?->address_line,
                'city' => $this->address?->city,
                'latitude' => $this->address?->latitude,
                'longitude' => $this->address?->longitude,
            ],
        ];
    }
}
