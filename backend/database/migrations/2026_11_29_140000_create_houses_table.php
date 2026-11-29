<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('houses', function (Blueprint $table) {
            $table->id();
            $table->string('title', 180);
            $table->string('slug')->unique();
            $table->string('city', 100);
            $table->string('district', 100);
            $table->string('postal_code', 20)->default('10115');
            $table->string('address', 255);
            $table->string('property_type', 50)->default('Apartment');
            $table->decimal('price_per_night', 10, 2);
            $table->unsignedInteger('max_guests')->default(2);
            $table->unsignedInteger('bedrooms')->default(1);
            $table->unsignedInteger('bathrooms')->default(1);
            $table->unsignedInteger('area_sqm')->default(55);
            $table->text('description');
            $table->string('main_image', 1000)->nullable();
            $table->json('amenities')->nullable();
            $table->decimal('rating', 3, 2)->default(4.80);
            $table->unsignedInteger('reviews_count')->default(0);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('houses');
    }
};