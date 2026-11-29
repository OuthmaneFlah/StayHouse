<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\House;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminController extends Controller
{
    public function stats()
    {
        $totalHouses = House::count();
        $totalBookings = Booking::count();
        $confirmedBookings = Booking::where('status', 'confirmed')->count();
        $totalRevenue = (float) Booking::where('status', 'confirmed')->sum('total_price');
        $totalUsers = User::where('role', 'user')->count();

        return response()->json([
            'stats' => [
                'total_houses' => $totalHouses,
                'total_bookings' => $totalBookings,
                'confirmed_bookings' => $confirmedBookings,
                'total_revenue' => round($totalRevenue, 2),
                'total_users' => $totalUsers,
            ],
        ]);
    }

    public function houses(Request $request)
    {
        $query = House::query()->latest('id');

        if ($request->filled('search')) {
            $search = trim((string) $request->input('search'));
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('city', 'like', "%{$search}%")
                    ->orWhere('district', 'like', "%{$search}%")
                    ->orWhere('postal_code', 'like', "%{$search}%");
            });
        }

        $perPage = min(max($request->integer('per_page', 100), 1), 200);
        $houses = $query->paginate($perPage);

        return response()->json($houses);
    }

    public function storeHouse(Request $request)
    {
        $validated = $request->validate([
            'title' => ['required', 'string', 'max:180'],
            'city' => ['required', 'string', 'max:100'],
            'district' => ['required', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'address' => ['required', 'string', 'max:255'],
            'property_type' => ['required', 'string', Rule::in(['Apartment', 'Loft', 'Studio', 'House', 'Villa'])],
            'price_per_night' => ['required', 'numeric', 'min:1', 'max:100000'],
            'max_guests' => ['required', 'integer', 'min:1', 'max:50'],
            'bedrooms' => ['required', 'integer', 'min:0', 'max:30'],
            'bathrooms' => ['required', 'integer', 'min:1', 'max:30'],
            'area_sqm' => ['required', 'integer', 'min:5', 'max:5000'],
            'description' => ['required', 'string', 'max:5000'],
            'main_image' => ['nullable', 'string', 'max:1000'],
            'gallery_images' => ['nullable', 'array', 'max:6'],
            'gallery_images.*' => ['string', 'max:1000'],
            'amenities' => ['nullable', 'array', 'max:30'],
            'amenities.*' => ['string', 'max:120'],
        ]);

        $baseSlug = Str::slug($validated['title']) ?: 'stayhaus-stay';
        $slug = $baseSlug;
        $counter = 1;
        while (House::where('slug', $slug)->exists()) {
            $slug = "{$baseSlug}-{$counter}";
            $counter++;
        }

        $defaultImg = 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1200&q=80';
        $mainImage = !empty($validated['main_image']) ? $validated['main_image'] : $defaultImg;

        $house = House::create([
            'title' => $validated['title'],
            'slug' => $slug,
            'city' => $validated['city'],
            'district' => $validated['district'],
            'postal_code' => !empty($validated['postal_code']) ? $validated['postal_code'] : '10115',
            'address' => $validated['address'],
            'property_type' => $validated['property_type'],
            'price_per_night' => $validated['price_per_night'],
            'max_guests' => $validated['max_guests'],
            'bedrooms' => $validated['bedrooms'],
            'bathrooms' => $validated['bathrooms'],
            'area_sqm' => $validated['area_sqm'],
            'description' => $validated['description'],
            'main_image' => $mainImage,
            'gallery_images' => $validated['gallery_images'] ?? [$mainImage, $defaultImg, $defaultImg],
            'amenities' => $validated['amenities'] ?? ['High-speed Wi-Fi', 'Heating', 'Equipped Kitchen'],
            'rating' => 5.0,
            'reviews_count' => 0,
        ]);

        return response()->json([
            'message' => 'Property created successfully.',
            'house' => $house,
        ], 201);
    }

    public function updateHouse(Request $request, House $house)
    {
        $validated = $request->validate([
            'title' => ['sometimes', 'required', 'string', 'max:180'],
            'city' => ['sometimes', 'required', 'string', 'max:100'],
            'district' => ['sometimes', 'required', 'string', 'max:100'],
            'postal_code' => ['nullable', 'string', 'max:20'],
            'address' => ['sometimes', 'required', 'string', 'max:255'],
            'property_type' => ['sometimes', 'required', 'string', Rule::in(['Apartment', 'Loft', 'Studio', 'House', 'Villa'])],
            'price_per_night' => ['sometimes', 'required', 'numeric', 'min:1', 'max:100000'],
            'max_guests' => ['sometimes', 'required', 'integer', 'min:1', 'max:50'],
            'bedrooms' => ['sometimes', 'required', 'integer', 'min:0', 'max:30'],
            'bathrooms' => ['sometimes', 'required', 'integer', 'min:1', 'max:30'],
            'area_sqm' => ['sometimes', 'required', 'integer', 'min:5', 'max:5000'],
            'description' => ['sometimes', 'required', 'string', 'max:5000'],
            'main_image' => ['nullable', 'string', 'max:1000'],
            'gallery_images' => ['nullable', 'array', 'max:6'],
            'gallery_images.*' => ['string', 'max:1000'],
            'amenities' => ['nullable', 'array', 'max:30'],
            'amenities.*' => ['string', 'max:120'],
        ]);

        if (array_key_exists('postal_code', $validated) && empty($validated['postal_code'])) {
            $validated['postal_code'] = $house->postal_code ?: '10115';
        }

        if (array_key_exists('main_image', $validated) && empty($validated['main_image'])) {
            $validated['main_image'] = $house->main_image;
        }

        $house->update($validated);

        return response()->json([
            'message' => 'Property updated successfully.',
            'house' => $house->fresh(),
        ]);
    }

    public function destroyHouse(House $house)
    {
        $house->delete();

        return response()->json([
            'message' => 'Property deleted successfully.',
        ]);
    }

    public function bookings(Request $request)
    {
        $query = Booking::query()
            ->with([
                'user:id,name,email,role',
                'house:id,title,slug,city,district,price_per_night',
            ])
            ->latest();

        if ($request->filled('status') && in_array($request->input('status'), ['confirmed', 'cancelled'], true)) {
            $query->where('status', $request->input('status'));
        }

        $bookings = $query->paginate($request->integer('per_page', 30));

        return response()->json($bookings);
    }

    public function storeBooking(Request $request)
    {
        $validated = $request->validate([
            'user_id' => ['nullable', 'integer', 'exists:users,id'],
            'house_id' => ['required', 'integer', 'exists:houses,id'],
            'check_in' => ['required', 'date_format:Y-m-d'],
            'check_out' => ['required', 'date_format:Y-m-d', 'after:check_in'],
            'guests' => ['required', 'integer', 'min:1', 'max:50'],
        ]);

        $targetUserId = $validated['user_id'] ?? $request->user()->id;

        $checkIn = Carbon::createFromFormat('Y-m-d', $validated['check_in'])->startOfDay();
        $checkOut = Carbon::createFromFormat('Y-m-d', $validated['check_out'])->startOfDay();
        $nights = (int) $checkIn->diffInDays($checkOut);

        if ($nights < 1) {
            return response()->json([
                'message' => 'Check-out date must be at least one day after check-in.',
            ], 422);
        }

        try {
            $booking = DB::transaction(function () use ($validated, $targetUserId, $checkIn, $checkOut, $nights) {
                $house = House::query()->lockForUpdate()->findOrFail($validated['house_id']);

                if ($validated['guests'] > $house->max_guests) {
                    abort(422, "Maximum guests allowed for this property is {$house->max_guests}.");
                }

                $overlapExists = Booking::query()
                    ->where('house_id', $house->id)
                    ->where('status', 'confirmed')
                    ->where('check_in', '<', $checkOut->toDateString())
                    ->where('check_out', '>', $checkIn->toDateString())
                    ->exists();

                if ($overlapExists) {
                    abort(409, 'Selected dates overlap with an existing confirmed booking.');
                }

                $totalPrice = round((float) $house->price_per_night * $nights, 2);

                do {
                    $code = 'SH-' . strtoupper(Str::random(8));
                } while (Booking::where('booking_code', $code)->exists());

                return Booking::create([
                    'booking_code' => $code,
                    'user_id' => $targetUserId,
                    'house_id' => $house->id,
                    'check_in' => $checkIn->toDateString(),
                    'check_out' => $checkOut->toDateString(),
                    'nights' => $nights,
                    'guests' => $validated['guests'],
                    'total_price' => $totalPrice,
                    'status' => 'confirmed',
                ]);
            });
        } catch (\Symfony\Component\HttpKernel\Exception\HttpException $e) {
            return response()->json([
                'message' => $e->getMessage(),
            ], $e->getStatusCode());
        }

        $booking->load(['user:id,name,email,role', 'house:id,title,slug,city,district,price_per_night']);

        return response()->json([
            'message' => 'Booking created by admin.',
            'booking' => $booking,
        ], 201);
    }

    public function cancelBooking(Booking $booking)
    {
        if ($booking->status === 'cancelled') {
            return response()->json([
                'message' => 'Booking is already cancelled.',
                'booking' => $booking->load(['user:id,name,email,role', 'house:id,title,slug,city,district,price_per_night']),
            ]);
        }

        $booking->update(['status' => 'cancelled']);

        return response()->json([
            'message' => 'Booking cancelled successfully.',
            'booking' => $booking->fresh()->load(['user:id,name,email,role', 'house:id,title,slug,city,district,price_per_night']),
        ]);
    }

    public function destroyBooking(Booking $booking)
    {
        $booking->delete();

        return response()->json([
            'message' => 'Booking removed permanently.',
        ]);
    }
}