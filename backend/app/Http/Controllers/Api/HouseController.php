<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\House;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class HouseController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'city' => ['nullable', 'string', 'max:100'],
            'property_type' => ['nullable', 'string', 'max:60'],
            'guests' => ['nullable', 'integer', 'min:1', 'max:20'],
            'search' => ['nullable', 'string', 'max:120'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $query = House::query();

        if (! empty($validated['city']) && $validated['city'] !== 'All') {
            $query->where('city', $validated['city']);
        }

        if (! empty($validated['property_type']) && $validated['property_type'] !== 'All') {
            $query->where('property_type', $validated['property_type']);
        }

        if (! empty($validated['guests'])) {
            $query->where('max_guests', '>=', (int) $validated['guests']);
        }

        if (! empty($validated['search'])) {
            $term = '%' . trim($validated['search']) . '%';
            $query->where(function ($q) use ($term) {
                $q->where('title', 'like', $term)
                    ->orWhere('city', 'like', $term)
                    ->orWhere('district', 'like', $term)
                    ->orWhere('address', 'like', $term);
            });
        }

        $perPage = $validated['per_page'] ?? 12;

        $houses = $query
            ->orderByDesc('is_featured')
            ->orderBy('id')
            ->paginate($perPage);

        $cities = House::query()
            ->select('city')
            ->distinct()
            ->orderBy('city')
            ->pluck('city');

        return response()->json([
            'data' => $houses->items(),
            'meta' => [
                'current_page' => $houses->currentPage(),
                'last_page' => $houses->lastPage(),
                'per_page' => $houses->perPage(),
                'total' => $houses->total(),
            ],
            'cities' => $cities,
        ]);
    }

    public function show(string $slug): JsonResponse
    {
        $house = House::where('slug', $slug)->firstOrFail();

        $confirmedBookings = $house->bookings()
            ->where('status', 'confirmed')
            ->orderBy('check_in')
            ->get(['check_in', 'check_out']);

        return response()->json([
            'house' => $house,
            'booked_ranges' => $confirmedBookings,
        ]);
    }
}