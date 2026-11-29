<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\House;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $bookings = $request->user()
            ->bookings()
            ->with('house:id,title,slug,city,district,main_image,price_per_night')
            ->orderByDesc('created_at')
            ->get();

        return response()->json([
            'bookings' => $bookings,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'house_id' => ['required', 'integer', 'exists:houses,id'],
            'check_in' => ['required', 'date', 'after_or_equal:today'],
            'check_out' => ['required', 'date', 'after:check_in'],
            'guests' => ['required', 'integer', 'min:1', 'max:20'],
        ]);

        $checkIn = Carbon::parse($validated['check_in'])->startOfDay();
        $checkOut = Carbon::parse($validated['check_out'])->startOfDay();
        $nights = $checkIn->diffInDays($checkOut);

        if ($nights < 1) {
            return response()->json([
                'message' => 'Booking must be at least 1 night.',
            ], 422);
        }

        $user = $request->user();

        $booking = DB::transaction(function () use ($validated, $checkIn, $checkOut, $nights, $user) {
            $house = House::query()
                ->where('id', $validated['house_id'])
                ->lockForUpdate()
                ->firstOrFail();

            if ((int) $validated['guests'] > (int) $house->max_guests) {
                abort(response()->json([
                    'message' => "Maximum guests allowed for this property is {$house->max_guests}.",
                ], 422));
            }

            $hasOverlap = Booking::query()
                ->where('house_id', $house->id)
                ->where('status', 'confirmed')
                ->where('check_in', '<', $checkOut->toDateString())
                ->where('check_out', '>', $checkIn->toDateString())
                ->exists();

            if ($hasOverlap) {
                abort(response()->json([
                    'message' => 'Selected dates overlap with an existing confirmed booking.',
                ], 409));
            }

            $totalPrice = round((float) $house->price_per_night * $nights, 2);
            $bookingCode = 'SH-' . strtoupper(Str::random(8));

            return Booking::create([
                'booking_code' => $bookingCode,
                'user_id' => $user->id,
                'house_id' => $house->id,
                'check_in' => $checkIn->toDateString(),
                'check_out' => $checkOut->toDateString(),
                'guests' => (int) $validated['guests'],
                'nights' => $nights,
                'total_price' => $totalPrice,
                'status' => 'confirmed',
            ]);
        });

        $booking->load('house:id,title,slug,city,district,main_image,price_per_night');

        return response()->json([
            'message' => 'Booking confirmed.',
            'booking' => $booking,
        ], 201);
    }

    public function cancel(Request $request, Booking $booking): JsonResponse
    {
        if ((int) $booking->user_id !== (int) $request->user()->id) {
            return response()->json([
                'message' => 'Unauthorized action.',
            ], 403);
        }

        if ($booking->status === 'cancelled') {
            return response()->json([
                'message' => 'Booking is already cancelled.',
            ], 422);
        }

        $booking->update([
            'status' => 'cancelled',
        ]);

        return response()->json([
            'message' => 'Booking cancelled.',
            'booking' => $booking->fresh('house:id,title,slug,city,district,main_image,price_per_night'),
        ]);
    }
}