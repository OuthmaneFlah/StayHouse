<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class House extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'slug',
        'city',
        'district',
        'postal_code',
        'address',
        'property_type',
        'price_per_night',
        'area_sqm',
        'bedrooms',
        'bathrooms',
        'max_guests',
        'rating',
        'reviews_count',
        'main_image',
        'gallery_images',
        'description',
        'amenities',
        'is_featured',
    ];

    protected function casts(): array
    {
        return [
            'price_per_night' => 'decimal:2',
            'rating' => 'decimal:1',
            'gallery_images' => 'array',
            'amenities' => 'array',
            'is_featured' => 'boolean',
        ];
    }

    public function bookings(): HasMany
    {
        return $this->hasMany(Booking::class);
    }

    public function favoritedBy(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'favorites')->withTimestamps();
    }
}