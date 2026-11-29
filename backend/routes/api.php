<?php

use App\Http\Controllers\Api\AdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BookingController;
use App\Http\Controllers\Api\FavoriteController;
use App\Http\Controllers\Api\HouseController;
use Illuminate\Support\Facades\Route;


Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

Route::get('/houses', [HouseController::class, 'index']);
Route::get('/houses/{slug}', [HouseController::class, 'show']);


Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    Route::get('/bookings', [BookingController::class, 'index']);
    Route::post('/bookings', [BookingController::class, 'store']);
    Route::patch('/bookings/{booking}/cancel', [BookingController::class, 'cancel']);

    Route::get('/favorites', [FavoriteController::class, 'index']);
    Route::post('/favorites/{house}/toggle', [FavoriteController::class, 'toggle']);

    
    Route::middleware('admin')
        ->prefix('admin')
        ->controller(AdminController::class)
        ->group(function () {
            Route::get('/stats', 'stats');

            Route::get('/houses', 'houses');
            Route::post('/houses', 'storeHouse');
            Route::put('/houses/{house}', 'updateHouse');
            Route::delete('/houses/{house}', 'destroyHouse');

            Route::get('/bookings', 'bookings');
            Route::post('/bookings', 'storeBooking');
            Route::patch('/bookings/{booking}/cancel', 'cancelBooking');
            Route::delete('/bookings/{booking}', 'destroyBooking');
        });
});