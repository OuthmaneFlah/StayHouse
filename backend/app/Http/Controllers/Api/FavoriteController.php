<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\House;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class FavoriteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $favorites = $request->user()
            ->favorites()
            ->orderByPivot('created_at', 'desc')
            ->get();

        return response()->json([
            'favorites' => $favorites,
            'favorite_ids' => $favorites->pluck('id')->values(),
        ]);
    }

    public function toggle(Request $request, House $house): JsonResponse
    {
        $user = $request->user();
        $exists = $user->favorites()->where('house_id', $house->id)->exists();

        if ($exists) {
            $user->favorites()->detach($house->id);
            $isFavorite = false;
        } else {
            $user->favorites()->attach($house->id);
            $isFavorite = true;
        }

        $favoriteIds = $user->favorites()->pluck('houses.id')->values();

        return response()->json([
            'is_favorite' => $isFavorite,
            'favorite_ids' => $favoriteIds,
        ]);
    }
}